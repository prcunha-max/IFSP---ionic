package br.com.autocare.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.os.Build;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Transporte Bluetooth clássico SPP/RFCOMM para adaptadores ELM327.
 * A tela do app lista somente dispositivos já pareados pelo Android.
 */
@CapacitorPlugin(
    name = "BluetoothSerial",
    permissions = {
        @Permission(alias = "bluetoothConnect", strings = { Manifest.permission.BLUETOOTH_CONNECT })
    }
)
public class BluetoothSerialPlugin extends Plugin {
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile BluetoothSocket socket;

    private BluetoothAdapter adapter() {
        return BluetoothAdapter.getDefaultAdapter();
    }

    private boolean needsRuntimePermission() {
        return Build.VERSION.SDK_INT >= Build.VERSION_CODES.S;
    }

    private boolean hasConnectPermission() {
        return !needsRuntimePermission() || getPermissionState("bluetoothConnect") == PermissionState.GRANTED;
    }

    @PluginMethod
    public void getPairedDevices(PluginCall call) {
        if (needsRuntimePermission() && !hasConnectPermission()) {
            requestPermissionForAlias("bluetoothConnect", call, "pairedPermissionResult");
            return;
        }
        BluetoothAdapter bluetooth = adapter();
        if (bluetooth == null) {
            call.reject("Este aparelho não possui Bluetooth.");
            return;
        }
        if (!bluetooth.isEnabled()) {
            call.reject("Ative o Bluetooth nas configurações do Android.");
            return;
        }
        try {
            JSArray devices = new JSArray();
            Set<BluetoothDevice> paired = bluetooth.getBondedDevices();
            for (BluetoothDevice device : paired) {
                JSObject item = new JSObject();
                item.put("name", device.getName() == null ? "Dispositivo Bluetooth" : device.getName());
                item.put("address", device.getAddress());
                devices.put(item);
            }
            JSObject result = new JSObject();
            result.put("devices", devices);
            call.resolve(result);
        } catch (SecurityException error) {
            call.reject("Permissão para acessar dispositivos Bluetooth não concedida.", error);
        }
    }

    @PermissionCallback
    private void pairedPermissionResult(PluginCall call) {
        if (hasConnectPermission()) getPairedDevices(call);
        else call.reject("Permissão de dispositivos próximos negada.");
    }

    @PluginMethod
    public void connect(PluginCall call) {
        if (needsRuntimePermission() && !hasConnectPermission()) {
            requestPermissionForAlias("bluetoothConnect", call, "connectPermissionResult");
            return;
        }
        String address = call.getString("address");
        if (address == null || address.trim().isEmpty()) {
            call.reject("Endereço Bluetooth não informado.");
            return;
        }
        BluetoothAdapter bluetooth = adapter();
        if (bluetooth == null || !bluetooth.isEnabled()) {
            call.reject("Bluetooth indisponível ou desligado.");
            return;
        }

        executor.execute(() -> {
            BluetoothSocket candidate = null;
            try {
                BluetoothDevice device = bluetooth.getRemoteDevice(address);
                try {
                    candidate = device.createRfcommSocketToServiceRecord(SPP_UUID);
                    candidate.connect();
                } catch (Exception secureError) {
                    if (candidate != null) {
                        try { candidate.close(); } catch (Exception ignored) { }
                    }
                    // Alguns clones ELM327 aceitam somente conexão RFCOMM insegura.
                    candidate = device.createInsecureRfcommSocketToServiceRecord(SPP_UUID);
                    candidate.connect();
                }
                socket = candidate;
                call.resolve();
            } catch (Exception error) {
                if (candidate != null) {
                    try { candidate.close(); } catch (Exception ignored) { }
                }
                socket = null;
                call.reject("Não foi possível conectar ao ELM327. Confira pareamento, alimentação e compatibilidade SPP.", error);
            }
        });
    }

    @PermissionCallback
    private void connectPermissionResult(PluginCall call) {
        if (hasConnectPermission()) connect(call);
        else call.reject("Permissão de dispositivos próximos negada.");
    }

    @PluginMethod
    public void sendCommand(PluginCall call) {
        String command = call.getString("command");
        int timeoutMs = call.getInt("timeoutMs", 3500);
        if (command == null || command.trim().isEmpty()) {
            call.reject("Comando OBD vazio.");
            return;
        }
        BluetoothSocket activeSocket = socket;
        if (activeSocket == null || !activeSocket.isConnected()) {
            call.reject("Nenhum adaptador ELM327 conectado.");
            return;
        }

        executor.execute(() -> {
            try {
                activeSocket.setSoTimeout(Math.max(1000, Math.min(timeoutMs, 10000)));
                OutputStream output = activeSocket.getOutputStream();
                InputStream input = activeSocket.getInputStream();
                output.write((command.trim() + "\r").getBytes(StandardCharsets.US_ASCII));
                output.flush();

                ByteArrayOutputStream response = new ByteArrayOutputStream();
                long deadline = System.currentTimeMillis() + Math.max(1000, Math.min(timeoutMs, 10000));
                boolean promptReceived = false;
                while (System.currentTimeMillis() < deadline) {
                    int value = input.read();
                    if (value < 0) break;
                    if (value == '>') {
                        promptReceived = true;
                        break;
                    }
                    response.write(value);
                }
                if (!promptReceived && response.size() == 0) {
                    call.reject("O adaptador não respondeu ao comando " + command + ".");
                    return;
                }
                JSObject result = new JSObject();
                result.put("response", response.toString("US-ASCII"));
                call.resolve(result);
            } catch (Exception error) {
                call.reject("Erro na comunicação com o ELM327: " + error.getMessage(), error);
            }
        });
    }

    @PluginMethod
    public void disconnect(PluginCall call) {
        executor.execute(() -> {
            BluetoothSocket active = socket;
            socket = null;
            try {
                if (active != null) active.close();
                call.resolve();
            } catch (Exception error) {
                call.reject("Erro ao desconectar o adaptador.", error);
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        BluetoothSocket active = socket;
        socket = null;
        try { if (active != null) active.close(); } catch (Exception ignored) { }
        executor.shutdownNow();
        super.handleOnDestroy();
    }
}
