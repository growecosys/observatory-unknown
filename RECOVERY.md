# observatory-unknown-v1

Sites v1 (publicada conforme inventário) · acesso custom · cloudflare
Origem 1aaaa3d02fbb417512ec752429d70b674afcf2b4
Árvore c9aec1215627318cf477a19861e5d3887a08ef08
Destino pretendido growecosys/observatory-unknown (privado). Nenhum envio ao GitHub.

34 arquivos de origem verificados pelo hash de blob. 33 idênticos. Arquivos alterados ou omitidos no pacote portátil:

- .openai/hosting.json

O manifesto .openai/hosting.json mantém apenas bindings e opções portáteis. Sem vínculo ativo com a implantação original. Metadados originais em provenance.json. README de migração adaptado do arquivo Grow_Repository_READMEs.zip. O README original, quando existente, foi mantido.

## Validação local

Node 24.24.0 e npm 11.21.3. Dependências instaladas em cópia isolada e reutilizadas para a validação da cópia filtrada. Rede externa de aplicação não exercitada. Comandos verificados em ambiente de teste:

```sh
npm run build
npm test
```

10 testes passaram. GET / local retornou 403 sem identidade e HTML 200 com identidade fictícia.

Worker e D1. Material da especificação incluído conforme o commit. Pacote externo v0.2 não comparado.

Sem bancos de produção, sessões reais, transações ou deploy. Serviços que confiam em cabeçalhos de identidade do Sites precisam de uma camada confiável de autenticação antes de exposição fora da plataforma. A visibilidade custom requer revisar a lista de colaboradores do destino privado. Este snapshot não constitui autorização de distribuição.
