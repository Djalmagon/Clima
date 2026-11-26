# PRD - Busca Clima

## 1. Resumo

O Busca Clima sera uma aplicacao web responsiva que permite ao usuario consultar as condicoes meteorologicas atuais de uma cidade. A consulta sera realizada por meio de um campo de busca centralizado e exibira um resumo visual na lateral esquerda e indicadores detalhados na area principal.

A aplicacao sera desenvolvida com Vite, TypeScript e JavaScript/HTML/CSS puros, sem frameworks de interface. Os dados serao obtidos exclusivamente pela API Open-Meteo.

## 2. Objetivos

- Permitir que o usuario encontre o clima atual informando o nome de uma cidade.
- Traduzir os dados tecnicos da API em uma interface clara e legivel.
- Apresentar temperatura, umidade, sensacao termica, probabilidade de chuva, vento e condicao do tempo.
- Indicar dia/noite e descricao da condicao com base nos dados WMO.
- Entregar uma experiencia responsiva em desktop, tablet e dispositivos moveis.
- Centralizar toda a integracao com Open-Meteo em funcoes reutilizaveis.

## 3. Escopo funcional

### 3.1 Busca de cidade

- A interface deve conter um campo de texto para o nome da cidade.
- O usuario deve iniciar a busca por meio de um botao ou da tecla Enter.
- O texto deve ser removido dos espacos extras nas extremidades antes da consulta.
- Uma busca vazia nao deve realizar requisicoes e deve informar ao usuario que um nome de cidade deve ser informado.
- Enquanto a busca estiver em andamento, deve existir um estado de loading unico que representa as duas requisicoes da API.
- Se nenhuma cidade for encontrada pelo geocoding, a aplicacao deve apresentar o empty state de ausencia de resultados.
- Se a cidade for encontrada, mas o clima falhar ou nao possuir dados validos, a aplicacao deve apresentar o mesmo empty state de ausencia de resultados.
- Erros de rede e respostas invalidas devem seguir o empty state, sem quebrar a interface ou expor detalhes tecnicos ao usuario.

### 3.2 Sequencia da consulta

1. Normalizar o texto digitado.
2. Consultar a API de geocoding com o nome da cidade.
3. Selecionar o primeiro resultado valido como localizacao principal.
4. Validar latitude, longitude e timezone.
5. Consultar a API de previsao usando latitude, longitude e timezone.
6. Validar os campos meteorologicos obrigatorios.
7. Renderizar os dados combinados da cidade e do clima.

As funcoes Open-Meteo devem receber parametros opcionais ou invalidos como ausentes e retornar `null` ou uma estrutura equivalente que represente ausencia de dados.

### 3.3 Primeira busca

- Ao abrir a aplicacao, nao deve haver dados meteorologicos simulados.
- O estado inicial deve mostrar um empty state claro, orientando o usuario a pesquisar uma cidade.
- O campo de busca deve estar visivel no topo da area central.

### 3.4 Informacoes exibidas

Na lateral esquerda:

- Temperatura atual.
- Nome da cidade.
- Codigo do pais.
- Dia atual.
- Indicador de dia ou noite.
- Weather code traduzido para descricao legivel.
- Horario atual do local pesquisado, quando a timezone estiver disponivel.
- Probabilidade de precipitacao como contexto secundario, por exemplo, "Chance de chuva".

Na area principal:

- Umidade relativa.
- Temperatura aparente.
- Probabilidade de precipitacao.
- Velocidade do vento.
- Direcao do vento.

Outros campos retornados pela API, como precipitacao em milimetros e elevacao, nao sao obrigatorios nesta versao.

## 4. Requisitos da API

### 4.1 Geocoding

Endpoint:

`https://geocoding-api.open-meteo.com/v1/search`

Parametros:

| Nome | Valor |
|---|---|
| `name` | Nome normalizado informado pelo usuario |
| `count` | `10` |
| `language` | `pt` |
| `format` | `json` |

Campos necessarios da resposta:

- `name`
- `latitude`
- `longitude`
- `country_code`
- `timezone`

Regras:

- Usar o primeiro item de `results`.
- Tratar `results` ausente, vazio ou invalido como localizacao nao encontrada.
- Preservar o nome retornado pela API para o exibido na interface.
- Exibir o codigo do pais em formato original, normalmente em letras maiusculas.

### 4.2 Previsao atual

Endpoint:

`https://api.open-meteo.com/v1/forecast`

Parametros:

| Nome | Valor |
|---|---|
| `latitude` | Latitude retornada pelo geocoding |
| `longitude` | Longitude retornada pelo geocoding |
| `hourly` | `temperature_2m` |
| `current` | Lista dos campos abaixo |
| `timezone` | Timezone retornada pelo geocoding |

Campos obrigatorios em `current`:

- `temperature_2m`
- `relative_humidity_2m`
- `apparent_temperature`
- `is_day`
- `wind_speed_10m`
- `wind_direction_10m`
- `precipitation_probability`
- `weather_code`

Campos obrigatorios em `current_units`:

- As unidades correspondentes aos campos obrigatorios que forem renderizados.

A ausencia de um campo obrigatorio deve invalidar o resultado meteorologico. Valores `null`, `NaN` ou tipos incompativeis nao devem ser renderizados.

### 4.3 Unidades

- Temperatura: Celsius, por meio de `temperature_2m` e `current_units.temperature_2m`.
- Umidade: percentual.
- Sensacao termica: Celsius.
- Probabilidade de precipitacao: percentual.
- Velocidade do vento: quilometros por hora, conforme a API.
- Direcao do vento: graus, conforme a API.
- O codigo WMO deve ser traduzido pela tabela local da aplicacao.

Os rotulos das unidades devem usar os valores de `current_units` sempre que estiverem presentes. Caso uma unidade esteja ausente, o texto nao deve mostrar uma unidade inventada ou deve aplicar apenas a unidade definida por esta especificacao.

### 4.4 Interpretacao do weather code

A aplicacao deve mapear os seguintes codigos WMO:

| Codigo | Descricao em portugues |
|---|---|
| 0 | Ceu limpo |
| 1 | Predominantemente limpo |
| 2 | Parcialmente nublado |
| 3 | Nublado |
| 45 | Neblina |
| 48 | Nevoeiro com geada |
| 51 | Garoa leve |
| 53 | Garoa moderada |
| 55 | Garoa intensa |
| 56 | Garoa congelante leve |
| 57 | Garoa congelante intensa |
| 61 | Chuva leve |
| 63 | Chuva moderada |
| 65 | Chuva forte |
| 66 | Chuva congelante leve |
| 67 | Chuva congelante forte |
| 71 | Neve leve |
| 73 | Neve moderada |
| 75 | Neve forte |
| 77 | Graos de neve |
| 80 | Pancadas de chuva leves |
| 81 | Pancadas de chuva moderadas |
| 82 | Pancadas de chuva fortes |
| 85 | Pancadas de neve leves |
| 86 | Pancadas de neve fortes |
| 95 | Trovoada |
| 96 | Trovoada com chuva de granizo leve |
| 99 | Trovoada com chuva de granizo forte |

Codigos fora da tabela devem exibir "Condicao nao informada".

## 5. Arquitetura tecnica

### 5.1 Organizacao

Estrutura recomendada:

- `src/main.ts`: inicializacao da aplicacao, template, eventos e estado da interface.
- `src/services/open-meteo.ts`: funcoes de geocoding, previsao e composicao da busca completa.
- `src/types/weather.ts`: interfaces e tipos da resposta da API e do modelo da interface.
- `src/utils/weather.ts`: interpretacao WMO, direcao do vento e formatacao.
- `src/style.css`: estilos globais, variaveis, componentes e responsividade.

Arquivos existentes podem ser reutilizados ou substituidos, desde que nao fiquem artefatos de codigo do template Vite sem uso.

### 5.2 Integracao

- Todo acesso HTTP a Open-Meteo deve ocorrer no arquivo de funcoes Open-Meteo.
- `main.ts` nao deve construir URLs da API diretamente.
- As funcoes devem usar `fetch` e validar `response.ok`.
- As respostas devem ser tipadas em TypeScript.
- Parametros obrigatorios devem ser verificados antes da requisicao.
- O projeto nao deve usar chave de API nem armazenar credenciais.
- Nao e necessario backend nesta versao.
- Nao e necessario banco de dados, autenticacao ou persistencia.

Interfaces conceituais:

```ts
interface GeoLocation {
  name: string
  latitude: number
  longitude: number
  countryCode: string
  timezone: string
}

interface WeatherData {
  temperature: number
  relativeHumidity: number
  apparentTemperature: number
  isDay: boolean
  windSpeed: number
  windDirection: number
  precipitationProbability: number
  weatherCode: number
  units: Record<string, string>
  time: string
}

interface WeatherSearchResult {
  location: GeoLocation
  weather: WeatherData
}
```

### 5.3 Funcoes esperadas

- `searchLocation(city: string): Promise<GeoLocation | null>`
- `getCurrentWeather(location: GeoLocation): Promise<WeatherData | null>`
- `searchWeather(city: string): Promise<WeatherSearchResult | null>`
- `getWeatherDescription(code: number): string`
- `getWindDirection(direction: number): string`

Os nomes podem variar, desde que as responsabilidades sejam preservadas e os modulos tenham uma separacao clara.

### 5.4 Estado da interface

Estados obrigatorios:

1. Inicial/empty state.
2. Loading.
3. Resultado encontrado.
4. Nenhum resultado ou erro tratado.

O estado anterior nao deve permanecer visivel durante o loading. A resposta mais recente deve prevalecer em buscas consecutivas.

Para evitar que uma requisicao lenta sobrescreva uma busca mais nova, o fluxo deve invalidar a busca anterior ao iniciar uma nova ou cancelar a requisicao pendente.

## 6. Requisitos visuais e UX

### 6.1 Estrutura geral

- Fundo da pagina em cinza muito claro, proximo de `#d9dbe0`.
- Container central com largura maxima de `1100px`.
- Fundo quase branco do container, proximo de `#f8f8fc`.
- Cantos com cerca de `32px`.
- Sombra suave.
- Layout em duas colunas: sidebar esquerda e conteudo principal.

### 6.2 Area superior

- O campo de busca deve ficar centralizado na parte superior da aplicacao.
- Deve ter tamanho amplo em desktop e ocupar a largura adequada em telas estreitas.
- Deve incluir botao ou icone de pesquisa com identificacao visual clara.
- Deve usar placeholder como "Buscar cidade".
- Deve possuir foco visivel e label acessivel.
- A tecla Enter deve executar a busca.

### 6.3 Sidebar

- Fundo branco.
- Icone grande da condicao climatica.
- Temperatura em fonte grande e fina.
- Nome da cidade e codigo do pais.
- Dia atual em formato legivel.
- Indicador visual de dia/noite.
- Descricao do weather code.
- Chance de chuva como informacao secundaria.

O icone deve variar por grupo de codigo WMO e por `is_day`.

### 6.4 Area principal

- Titulo curto, como "Detalhes do clima".
- Grade responsiva de cards.
- Tres colunas em telas grandes.
- Dois cards por linha em tamanhos intermediarios.
- Uma coluna em telas estreitas.

### 6.5 Cards

- Fundo branco.
- Sem borda.
- Cantos arredondados de aproximadamente `20px`.
- Sombra muito suave.
- Espacamento interno generoso.
- Rotulo pequeno em cinza no topo.
- Valor em destaque abaixo do rotulo.
- Direcao do vento deve combinar grau e sentido, por exemplo, "63° NE".

Cards previstos:

- Umidade relativa.
- Sensacao termica.
- Probabilidade de precipitacao.
- Velocidade do vento.
- Direcao do vento.
- Um card opcional para precipitacao atual.

### 6.6 Tipografia e cores

- Fonte limpa e arredondada, preferencialmente Poppins ou Nunito carregada via Google Fonts.
- Texto principal em `#1a1a2e`.
- Rotulos em `#9a9aa8`.
- Destaque azul-violeta em `#4a4fd0`.
- Destaque amarelo ou laranja em `#fbbf24`.
- Todas as cores principais devem ser declaradas em variaveis CSS dentro de `:root`.

### 6.7 Estados visuais

Empty state:

- Representacao simples de busca ou clima.
- Titulo, por exemplo, "Nenhuma cidade encontrada".
- Texto curto explicativo.
- Nenhum dado ficticio.

Loading:

- Indicador claro na area de busca e/ou sobre o dashboard.
- Campos existentes podem permanecer visiveis, mas o estado deve comunicar que os dados estao sendo atualizados.
- O botao pode ser desativado durante a requisicao.

Erro:

- Deve usar a mesma linguagem visual do empty state.
- Deve ser breve e nao tecnico.

### 6.8 Responsividade

- Acima de `1024px`: layout em duas colunas e cards em tres colunas.
- Entre `640px` e `1024px`: sidebar pode permanecer em cima ou assumir largura menor, conforme o restante da composicao; cards em duas colunas.
- Abaixo de `640px`: sidebar e area principal empilhadas; cards em uma coluna.
- O container deve respeitar padding lateral e nao ultrapassar a largura da viewport.

### 6.9 Acessibilidade

- O campo de busca deve possuir `<label>` associado.
- Botao e links devem usar elementos semanticos.
- Icones informativos devem possuir texto alternativo ou `aria-label`.
- O loading deve ser anunciado com `aria-live="polite"` ou equivalente.
- Mensagens de nenhum resultado devem ser anunciadas pelo leitor de tela.
- O foco deve permanecer visivel em todos os elementos interativos.
- O contraste deve ser adequado para texto principal, rotulos e botoes.
- Valores meteorologicos devem ser escritos em HTML com unidades legiveis.

## 7. Requisitos nao funcionais

- Compatibilidade com navegadores modernos.
- Codigo em TypeScript com tipagem rigorosa suficiente para evitar `any`.
- Aplicacao responsiva entre aproximadamente `320px` e `1920px`.
- Nao depender de imagens remotas para dados essenciais; icones podem ser SVG locais ou CSS.
- A interface nao deve bloquear a navegacao durante o loading.
- Tempos de requisicao nao especificados; nao deve haver timeout proprio nesta versao.
- A aplicacao deve carregar a partir do comando `npm run dev` do projeto Vite.
- O build de producao deve ser gerado por `npm run build`.

## 8. Criterios de aceitacao

- O usuario digita uma cidade e confirma por Enter ou botao.
- Duas requisicoes logicas fazem parte de uma unica busca visual.
- O sistema consulta o geocoding e usa latitude, longitude e timezone no endpoint de clima.
- O resultado mostra nome da cidade, codigo do pais, temperatura, umidade, sensacao termica, dia/noite, weather code e vento.
- Uma cidade inexistente exibe um empty state.
- Uma falha durante a segunda requisicao exibe o empty state.
- Um nome vazio nao realiza requisicao.
- O loading aparece durante a busca.
- O layout segue o estilo soft UI, com container claro, sidebar branca e cards brancos.
- Em telas estreitas, sidebar e cards sao empilhados.
- Os dados nulos ou incompletos nao sao exibidos como zero ou como texto indefinido.
- O build `npm run build` conclui sem erros.

