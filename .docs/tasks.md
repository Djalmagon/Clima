# Tarefas de implementacao - Busca Clima

Referencia principal: [PRD](./prd.md).

Todas as tarefas devem seguir os requisitos do PRD. Ao concluir uma tarefa, marque o checkbox correspondente como `[x]` e adicione apenas os testes ou verificacoes previstos na propria tarefa.

## Fase 1 - Base do projeto

- [x] **Task 1 - Limpar o template Vite e preparar a estrutura**
  - Remover os componentes, imagens e estilos do template que nao sao usados pela aplicacao.
  - Criar a estrutura de arquivos recomendada pelo PRD sem implementar ainda regras de negocio:
    - `src/types/weather.ts`
    - `src/services/open-meteo.ts`
    - `src/utils/weather.ts`
  - Ajustar o titulo e o idioma base da pagina em `index.html`.
  - Referencias no PRD: secoes 5.1 e 7.
  - **Criterio de aprovacao:** `npm run build` continua compilando; o projeto nao importa mais arquivos de template Vite, SVGs, counter ou assets nao utilizados; os arquivos da nova arquitetura existem e o HTML base esta pronto para a aplicacao.

- [x] **Task 2 - Definir os tipos TypeScript do dominio**
  - Criar os tipos e interfaces usados pela aplicacao para geocoding, clima, unidades e resultado composto.
  - Cobrir os formatos recebidos das respostas da API e evitar o uso de `any`.
  - Referencias no PRD: secoes 4.1, 4.2 e 5.2.
  - **Criterio de aprovacao:** os tipos representam os campos obrigatorios e opcionais previstos no PRD; `GeoLocation`, `WeatherData` e `WeatherSearchResult` existem ou possuem equivalentes claros; `npm run build` passa sem erros de tipo.

## Fase 2 - Interpretacao e integracao com Open-Meteo

- [ ] **Task 3 - Implementar utilitarios WMO e formatacao**
  - Implementar a tabela local completa de weather codes da secao 4.4.
  - Implementar a conversao de graus em sentido cardinal e o fallback `"Condicao nao informada"` para codigos desconhecidos.
  - Incluir formatacoes auxiliares de temperatura, umidade, chuva, vento e horario somente quando necessario ao projeto.
  - Referencias no PRD: secoes 4.3 e 4.4.
  - **Criterio de aprovacao:** todos os codigos WMO listados retornam a descricao em portugues correta; codigo desconhecido retorna `"Condicao nao informada"`; uma amostra de graus retorna os sentidos esperados, como 63 graus como `"NE"`; nenhum utilitario retorna texto com unidade inventada.

- [ ] **Task 4 - Implementar o geocoding do Open-Meteo**
  - Criar a funcao `searchLocation(city: string)` ou equivalente no arquivo de servicos.
  - Normalizar o texto, validar parametros antes da requisicao e montar o endpoint de geocoding com os parametros `name`, `count=10`, `language=pt` e `format=json`.
  - Usar `fetch`, verificar `response.ok` e tratar respostas de rede ou payload invalido como `null`.
  - Validar o primeiro resultado e mapear `name`, `latitude`, `longitude`, `countryCode` e `timezone`.
  - Referencias no PRD: secoes 3.1, 3.2, 4.1 e 5.2.
  - **Criterio de aprovacao:** entrada vazia ou invalida nao faz requisicao; uma resposta valida usa o primeiro resultado; resultados vazios, malformados ou com latitude, longitude ou timezone invalidas retornam `null`; nenhum detalhe tecnico do erro e usado pela interface.

- [ ] **Task 5 - Implementar a consulta de clima atual**
  - Criar a funcao `getCurrentWeather(location: GeoLocation)` ou equivalente.
  - Montar o endpoint de previsao usando latitude, longitude e timezone, com `hourly=temperature_2m` e todos os campos obrigatorios em `current`.
  - Validar `response.ok`, `current`, `current_units` e todos os campos obrigatorios.
  - Rejeitar `null`, `NaN`, tipos incompatíveis e valores meteorologicos ausentes.
  - Referencias no PRD: secoes 3.2, 4.2, 4.3 e 5.2.
  - **Criterio de aprovacao:** entradas invalidas nao fazem requisicao; payload incompleto retorna `null`; todos os campos obrigatorios sao validados antes do mapeamento; unidades presentes sao preservadas e nao sao criadas unidades quando os dados nao as informarem.

- [ ] **Task 6 - Compor a busca completa e proteger resultados concorrentes**
  - Criar `searchWeather(city: string)` ou equivalente, encadeando geocoding e clima.
  - Invalidar ou cancelar a busca anterior quando uma nova busca iniciar.
  - Garantir que apenas a resposta mais recente possa ser retornada ou aplicada pela interface.
  - Referencias no PRD: secoes 3.2, 5.3 e 5.4.
  - **Criterio de aprovacao:** busca valida executa geocoding e previsao em sequencia; falha em qualquer etapa retorna ausencia de dados sem excecao nao tratada; uma busca antiga nao sobrescreve o resultado de uma busca nova em testes ou simulacoes do fluxo.

## Fase 3 - Interface

- [ ] **Task 7 - Implementar o shell visual e o formulario de busca**
  - Criar a estrutura central responsiva com campo de busca, botao e container principal em `main.ts`.
  - Implementar o template para os estados de inicializacao, loading, resultado e vazio/erro.
  - Remover espacos extras antes da busca e executar por clique ou Enter.
  - Referencias no PRD: secoes 3.1, 3.3, 6.1, 6.2 e 6.7.
  - **Criterio de aprovacao:** a aplicacao abre sem dados simulados e mostra o empty state inicial; o campo tem label associado, placeholder `"Buscar cidade"` e Enter dispara a busca; busca vazia mostra orientacao e nao chama o serviço; o botao fica desativado durante loading.

- [ ] **Task 8 - Implementar os estados de loading e nenhum resultado**
  - Conectar o estado de interface ao resultado de `searchWeather`.
  - Mostrar um unico estado de carregamento para as duas requisicoes logicas.
  - Ocultar o estado anterior durante loading e mostrar empty state breve em ausencia de resultado ou erro.
  - Referencias no PRD: secoes 3.1, 5.4, 6.7 e 8.
  - **Criterio de aprovacao:** ao iniciar busca, o dashboard anterior deixa de ser exibido e um loading claramente identificavel aparece; geocoding inexistente ou falha da previsao usam a mesma linguagem visual de nenhum resultado; carregamento e mensagens sao anunciados por tecnologia assistiva.

- [ ] **Task 9 - Renderizar a sidebar com os dados do clima**
  - Renderizar temperatura, nome da cidade, codigo do pais, dia atual, dia/noite, descricao WMO, horario local e chance de chuva.
  - Usar os utilitarios WMO e selecionar visualmente o icone conforme grupo do codigo e `is_day`.
  - Referencias no PRD: secoes 3.4, 4.4, 6.3 e 8.
  - **Criterio de aprovacao:** os dados obrigatorios aparecem apos uma resposta valida; valores ausentes nao sao exibidos como zero ou texto indefinido; dia/noite e weather code correspondem aos dados recebidos; cidade preserva o nome da API e o pais usa o codigo original.

- [ ] **Task 10 - Renderizar os cards de detalhes**
  - Criar os cards para umidade, sensacao termica, probabilidade de precipitacao, velocidade do vento e direcao do vento.
  - Opcionalmente renderizar o card de precipitacao atual somente quando o campo estiver disponível e validado.
  - Combinar grau e sentido para direcao, por exemplo `"63° NE"`, e usar unidades da API.
  - Referencias no PRD: secoes 3.4, 4.3, 6.4, 6.5 e 8.
  - **Criterio de aprovacao:** cada card obrigatorio mostra rotulo e valor legivel; valores e unidades usam `current_units` quando presentes; direcao combina graus e sentido; nenhum campo invalido gera texto falso ou card com valor zero artificial.

## Fase 4 - Responsividade, acessibilidade e acabamento

- [ ] **Task 11 - Aplicar o visual soft UI e a responsividade**
  - Substituir completamente os estilos do template por estilos da aplicacao.
  - Declarar as cores principais em variaveis CSS dentro de `:root`.
  - Implementar fundo, container de 1100px, radius, sombras, sidebar branca, cards brancos e tipografia definida no PRD.
  - Criar grades em tres colunas acima de 1024px, duas entre 640px e 1024px e uma abaixo de 640px.
  - Empilhar sidebar e conteudo principal em telas estreitas.
  - Referencias no PRD: secoes 6.1, 6.3, 6.4, 6.5, 6.6 e 6.8.
  - **Criterio de aprovacao:** a aplicacao segue as cores, formas e largura especificadas; o layout funciona visualmente entre aproximadamente 320px e 1920px; em largura estreita, sidebar/conteudo e cards ficam empilhados; o container nao ultrapassa a viewport.

- [ ] **Task 12 - Garantir acessibilidade e semantica**
  - Revisar botoes, label do campo, foco visivel, alternativos dos icones e contraste.
  - Garantir semantica adequada e estados com `aria-live` para loading e nenhum resultado.
  - Escrever valores meteorologicos em HTML com unidades legiveis.
  - Referencias no PRD: secoes 6.2, 6.7 e 6.9.
  - **Criterio de aprovacao:** o campo possui `<label>` associado; botao e elementos interativos sao semanticos e têm foco visivel; loading e mensagens sao anunciados; icones possuem texto alternativo ou `aria-label`; tamanhos e contrastes principais permanecem legiveis.

- [ ] **Task 13 - Validacao final do fluxo e do build**
  - Testar o fluxo completo com pelo menos uma cidade valida, uma cidade inexistente, entrada vazia e falha simulada da segunda requisicao.
  - Verificar dados incompletos e respostas nulas para garantir que nao aparecam como zero.
  - Executar `npm run dev` e `npm run build`.
  - Referencias no PRD: secoes 3, 5.4, 7 e 8.
  - **Criterio de aprovacao:** Enter e botao iniciam a busca; duas requisicoes logicas representam uma unica busca; cidade valida mostra todos os dados obrigatorios; entradas vazias nao fazem requisicao; cidade inexistente e falha da previsao mostram empty state; buscas consecutivas nao permitem sobrescrita antiga; `npm run dev` inicia e `npm run build` conclui sem erros.
