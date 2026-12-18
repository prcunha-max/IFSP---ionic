# AutoCare — Controle de manutenção preventiva

Aplicativo Ionic + React + TypeScript para registrar utilizações do veículo e acompanhar manutenções por quilometragem ou tempo, considerando o primeiro limite atingido.

## Funcionalidades

- Cadastro/edição de veículo.
- Registro de saída e chegada com data e hora automáticas.
- Validação do hodômetro e cálculo de distância e duração.
- Plano de manutenção por km e/ou meses.
- Alertas de manutenção vencida ou próxima.
- Registro de serviços e custos.
- Histórico de utilizações e manutenções.
- Persistência com Capacitor Preferences e fallback para localStorage no navegador.
- Notificações locais no Android quando um limite de manutenção é atingido ao finalizar uma utilização.
- Integração Android com adaptadores ELM327 Bluetooth clássico (SPP/RFCOMM), listando dispositivos previamente pareados e lendo RPM, velocidade, temperatura e odômetro quando suportado.

## Requisitos

- Node.js LTS
- npm
- VS Code (opcional)
- Para Android: Android Studio e SDK Android

## Como executar no navegador

1. Extraia o ZIP.
2. Abra a pasta `AutoCare` no VS Code.
3. Abra o terminal na pasta do projeto.
4. Execute:

```bash
npm install
npm run dev
```

5. Acesse o endereço informado pelo Vite (normalmente http://localhost:5173).

Para validar a versão de produção:

```bash
npm run build
```

## Integração ELM327 Bluetooth clássico (Android)

A integração foi implementada com um plugin Capacitor nativo próprio, usando Bluetooth clássico SPP/RFCOMM. Ela não usa o plugin BLE, pois muitos ELM327 Bluetooth são dispositivos seriais clássicos.

1. Instale o aplicativo no Android e pareie o ELM327 nas configurações Bluetooth do sistema (PIN comum em alguns modelos: `1234` ou `0000`; consulte o manual do adaptador).
2. Abra a aba **OBD-II** no AutoCare e atualize os dispositivos pareados.
3. Selecione o adaptador para conectar.
4. Toque em **Atualizar** para ler RPM, velocidade e temperatura. O odômetro só aparece se o veículo oferecer o PID 01A6. Na tela de utilização, o botão “Importar hodômetro do OBD-II” tenta preencher os campos inicial/final automaticamente; se não houver suporte, digite a leitura do painel.

O AutoCare não faz varredura de dispositivos não pareados nesta versão: o pareamento é realizado pelo Android. Isso evita solicitar permissão de busca Bluetooth sem necessidade.

### Arquivos nativos da integração

O código-fonte do plugin está em `native-android/`. Depois de criar a plataforma Android, copie `native-android/app/src/main/java/br/com/autocare/app/BluetoothSerialPlugin.java` para o mesmo caminho dentro de `android/app/src/main/java/` e use o `MainActivity.java` fornecido como base para registrar o plugin. Mescle as permissões do arquivo `native-android/app/src/main/AndroidManifest.xml` ao manifesto gerado pelo Capacitor.

## Como preparar para Android

Depois de instalar as dependências:

```bash
npm install @capacitor/cli
npx cap add android
# Copie/mescle os arquivos de native-android conforme instruções acima
npm run build
npx cap sync android
npx cap open android
```

Abra o projeto no Android Studio e execute em um emulador ou aparelho. A permissão para notificações será solicitada quando o aplicativo tentar gerar o primeiro alerta.

## Como usar

1. Entre pela tela inicial. Esta versão é uma demonstração: o botão Entrar não autentica usuário.
2. Confira ou altere o veículo na aba **Veículo**.
3. Antes de sair, abra **Uso**, informe o hodômetro e toque em **Registrar saída**.
4. Ao retornar, informe o hodômetro final e toque em **Finalizar utilização**.
5. Consulte **Serviços** para acompanhar os limites por quilometragem e tempo.
6. Ao executar um serviço, use **Registrar serviço realizado**. Isso inicia um novo ciclo de manutenção.
7. Consulte **Histórico** para ver viagens e serviços.

## Regras importantes

- A quilometragem final nunca pode ser menor que a inicial.
- Uma nova viagem não deve ser iniciada antes de finalizar a anterior (controle de viagem em andamento é mantido apenas enquanto o app permanece aberto nesta versão).
- A manutenção vence se `km atual >= última km + intervalo km` **OU** `data atual >= última data + intervalo em meses`.
- Há aviso antecipado quando faltam até 500 km ou até 30 dias.
- Os intervalos de manutenção são exemplos e precisam ser ajustados ao manual do fabricante e às condições reais do veículo.
- Os dados são armazenados localmente no aparelho/navegador. Não há sincronização em nuvem nem conta real nesta versão.

## Próximas melhorias recomendadas

- Persistir uma viagem em andamento para que ela sobreviva ao fechamento do app.
- Integrar leituras OBD em segundo plano com controle de consumo de bateria e reconexão automática.
- Usar SQLite quando houver necessidade de consultas relacionais e maior volume de dados.
- Implementar autenticação real e backup/sincronização.
- Permitir vários veículos por usuário com seleção explícita do veículo ativo.
- Permitir configurar alertas antecipados e regras específicas por fabricante/modelo.
- Incluir inspeções de segurança por condição de uso, além de intervalos fixos.
- Implementar edição/exclusão auditável de registros.

## Observação técnica

A aplicação usa `@capacitor/preferences` para persistência simples no dispositivo e `localStorage` como apoio no navegador. Para um produto com maior volume de dados, relatórios e relacionamentos, recomenda-se migrar a camada de persistência para SQLite.


### Limitações da integração OBD-II

- A comunicação foi preparada para ELM327 Bluetooth clássico SPP; adaptadores BLE ou Wi-Fi exigem outro transporte.
- A leitura do odômetro usa o PID 01A6, que não está disponível em todos os veículos. O hodômetro manual continua sendo a fonte de referência quando esse PID não for suportado.
- RPM (010C), velocidade (010D) e temperatura do líquido de arrefecimento (0105) também podem não estar disponíveis em alguns veículos.
- A implementação lê os parâmetros sob demanda; ainda não registra telemetria continuamente nem calcula distância automaticamente em segundo plano.
- Teste com o veículo estacionado. O aplicativo não substitui diagnóstico profissional e não deve ser usado para operar o telefone enquanto dirige.
