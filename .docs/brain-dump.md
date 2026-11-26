# Projeto: Busca Clima

Este projeto vai pegar a cidade e baseado nisso, consultar o clima daquela região, exibindo as principais informações de clima, temperatura, humidade e etc.

### Aspectos Técnicos

O projeto vai ser feito em Vite + Vanilla + TypeScript

### Informações da API que será usada no projeto: 

Ele vai usar a API OpenMeteo, com os seguintes endpoints:

#### Para pegar a latitude, longitude e timezone, baseado no nome da cidade:

https://geocoding-api.open-meteo.com/v1/search?name=(NOME_DA_CIDADE)&count=10&language=pt&format=json

{NOME_DA_CIDADE} = Nome da cidade que o usuário dgiitou

Exemplo de reposta:
{
  "results": [
    {
      "id": 3450554,
      "name": "Salvador",
      "latitude": -12.97563,
      "longitude": -38.49096,
      "elevation": 4,
      "feature_code": "PPLA",
      "country_code": "BR",
      "admin1_id": 3471168,
      "admin2_id": 6321026,
      "timezone": "America/Bahia",
      "population": 2711840,
      "country_id": 3469034,
      "country": "Brasil",
      "admin1": "Bahia",
      "admin2": "Salvador"
    }
  ],
}

Informações que PRECISAMOS:
- name
- latitude
- longitude
- country_code
- timezone

#### Para pegar as informações de clima:

https://api.open-meteo.com/v1/forecast?latitude={LATITUDE}&longitude={LONGITUDE}&hourly=temperature_2m&current=precipitation_probability,temperature_2m,relative_humidity_2m,apparent_temperature,is_day,wind_speed_10m,wind_direction_10m,precipitation,weather_code&timezone={TIMEZONE}


{LATITUDE} = Latitude
{LONGITUDE} = Longitude
{TIMEZONE} = Timezone

Exemplo de resposta:

{
  "latitude": -12.970122,
  "longitude": -38.45456,
  "generationtime_ms": 0.191211700439453,
  "utc_offset_seconds": 0,
  "timezone": "GMT",
  "timezone_abbreviation": "GMT",
  "elevation": 57,
  "current_units": {
    "time": "iso8601",
    "interval": "seconds",
    "precipitation_probability": "%",
    "temperature_2m": "°C",
    "relative_humidity_2m": "%",
    "apparent_temperature": "°C",
    "is_day": "",
    "wind_speed_10m": "km/h",
    "wind_direction_10m": "°",
    "precipitation": "mm",
    "weather_code": "wmo code"
  },
  "current": {
    "time": "2026-11-19T23:00",
    "interval": 900,
    "precipitation_probability": 0,
    "temperature_2m": 26.4,
    "relative_humidity_2m": 85,
    "apparent_temperature": 29.7,
    "is_day": 0,
    "wind_speed_10m": 17.2,
    "wind_direction_10m": 63,
    "precipitation": 0,
    "weather_code": 3
  }
}

Informações que precisamos da resposta:

Na resposta eu tenho 2  itens:

- current_units tem as unidades de medidas das propriedades
- current tem os valores das propriedades

Propriedades obrigatorias:

- temperature_2m
- relative_humidity_2m
- apparent_temperature
- is_day
- wind_speed_10m
- wind_direction_10m
- precipitation_probability

#### Informação importante:

Teremos um arquivo com as funções do OpenMeteo, para que o projeto não faça requisição direta a API mas sim use as funções desse arquivo.

Fluxo de pesquisa para receber o nome da cidade e pegar as informações de clima:

- O usuário digita o nome da cidade.
- O projeto pega o nome e usa o OpenMeteo para pegar a latitude, longitude e timezone dessa cidade.
- Ao pegar latitude, longitude e timezone, o projeto usa essas informações para fazer essa requisição e pegar as informações do clima dessa localização.
- Caso não ache as informçaões da cidade, se comportar como se não tivesse achado nada.
- Caso ache as informações da cidade mas não as de clima, se comportar como se não tivesse achado nada.

A busca envolve as 2 requisições (bucar latitude/longitude/timezone + buscar clima), mas para o usuário é uma só, com loading. 

As funções do OpenMeteo devem verificar se os parâmetros vieram, caso contrário, age como se não tivesse vindo.

### Aspectos visuais (design e UX)

Tem que ter Empty State.

Teremos uma área SUPERIOR centralizada que tem apenas o campo de busca da cidade.

O projeto tera um sidebar a esquerda com as seguintes informações:
- Temperatura
- Nome da cidade, Código do país
- Dia atual
- Se é dia/noite (baseado no is_day)
- Weather code

Na área principal:
- Humidade relativa
- Temperatura aparente
- Probabilidade de preciptação
- Velocidade/Direção do vento

## Design geral

Referência: dashboard de clima moderno, limpo e claro (estilo "soft UI").

### Estrutura
- Fundo da página cinza muito claro (ex: #d9dbe0).
- Um container central com largura máxima de 1100px, fundo quase branco
  (ex: #f8f8fc) e cantos bem arredondados (cerca de 32px), com sombra suave.
- Dentro do container, duas colunas:
  - Sidebar à esquerda (fundo branco): campo de busca no topo, ícone grande
    do clima, temperatura em fonte grande e fina, dia e hora, e descrição
    do tempo (ex: "Nublado", "Chance de chuva: 30%").
  - Área principal à direita: título e, abaixo, uma grade de cards.

### Cards
- Fundo branco, cantos arredondados (cerca de 20px), sem borda,
  sombra bem suave e bastante espaçamento interno.
- Cada card tem um rótulo pequeno em cinza no topo e o valor grande em
  destaque (ex: "Vento 17,2 km/h", "Umidade 85%").
- Grade de 3 colunas em telas grandes.

### Tipografia e cores
- Fonte limpa e arredondada (ex: Poppins ou Nunito, via Google Fonts).
- Texto escuro (#1a1a2e), rótulos em cinza (#9a9aa8).
- Cor de destaque: azul-violeta (#4a4fd0). Amarelo/laranja (#fbbf24)
  para sol e destaques.
- Cores em variáveis CSS (:root).

### Responsivo
- Em telas estreitas, empilhar sidebar e área principal.

Informações de interpretação sobre Weather code:

WMO Weather interpretation codes (WW)
Code	Description
0	Clear sky
1	Mainly clear
2	Partly cloudy
3	Overcast
45	Fog
48	Depositing rime fog
51	Light drizzle
53	Moderate drizzle
55	Dense drizzle
56	Light freezing drizzle
57	Dense freezing drizzle
61	Slight rain
63	Moderate rain
65	Heavy rain
66	Light freezing rain
67	Heavy freezing rain
71	Slight snowfall
73	Moderate snowfall
75	Heavy snowfall
77	Snow grains
80	Slight rain showers
81	Moderate rain showers
82	Violent rain showers
85	Slight snow showers
86	Heavy snow showers
95	Thunderstorm
96	Thunderstorm with slight hail *
97	Heavy thunderstorm
99	Thunderstorm with heavy hail *