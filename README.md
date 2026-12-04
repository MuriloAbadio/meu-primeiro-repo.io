# 🏁 Viva Sua Profissão — Engenharia de Software no Automobilismo

Portal educativo e interativo dedicado à carreira de **Engenheiro de Software para Automobilismo**, abordando telemetria, análise de dados, simulação veicular, sistemas embarcados e mercado de trabalho.

🔗 **Acesse o projeto online:** [muriloabadio.github.io/meu-primeiro-repo.io](https://muriloabadio.github.io/meu-primeiro-repo.io/)

---

## 📋 Sobre o Projeto

Desenvolvido como parte do projeto **Viva Sua Profissão** do **Curso Técnico em Desenvolvimento de Sistemas (Proz Educação)**, este site estático apresenta de forma prática e visual como a tecnologia e o desenvolvimento de software impulsionam o desempenho e a estratégia nas pistas.

### ✨ Funcionalidades Principais

* **Guia de Carreira (`index.html`):** Visão geral sobre a rotina do profissional, áreas de atuação (telemetria, estratégia, sistemas embarcados/ECU) e perguntas frequentes.
* **Habilidades & Mercado (`pages/habilidades.html`):** Lista de *hard skills* (Python, C/C++, protocolo CAN, MATLAB/Simulink) e *soft skills*, além de uma trilha de estudos recomendada.
* **Simulador de Telemetria (`pages/telemetria.html`):** Ferramenta interativa em JavaScript que calcula estimativas de tempo de volta no **Autódromo de Interlagos (4,309 km)** com base no modelo do carro, carga de combustível e condições climáticas da pista.
* **Materiais & E-book (`pages/materiais.html`):** Landing page com captura de e-mail (*ebook-gate*) que libera o download gratuito do e-book *"Engenharia de Software no Automobilismo - Edição Iniciante"*.
* **Arquitetura (`pages/sobre.html`):** Documentação sobre a estrutura do projeto e hospedagem estática.

---

## 🛠️ Tecnologias Utilizadas

* **HTML5** — Estruturação semântica das páginas e SEO (`robots.txt` e `sitemap.xml`).
* **CSS3** — Estilização responsiva com tema escuro (*Motorsport Engineer*) e variáveis CSS customizadas.
* **JavaScript (Vanilla)** — Lógica do simulador de telemetria (`telemetria.js`) e controle de modal/download do e-book (`ebook-gate.JS`).
* **GitHub Pages** — Hospedagem gratuita e versionamento contínuo.

---

## 📁 Estrutura de Diretórios

```text
meu-primeiro-repo.io/
├── css/
│   └── style.css                 # Folha de estilos principal do portal
├── ebook/
│   └── Engenharia de Software no Automobilismo - Edição Iniciante.pdf
├── img/
│   ├── banner.webp               # Banner promocional do e-book
│   └── exemplo.webp              # Imagem de destaque da página inicial
├── js/
│   ├── ebook-gate.JS             # Modal de captura de e-mail e liberação do PDF
│   └── telemetria.js             # Motor de cálculo e simulação de voltas
├── pages/
│   ├── habilidades.html          # Competências e trilha de carreira
│   ├── materiais.html            # Divulgação e download do e-book
│   ├── sobre.html                # Detalhes técnicos e arquitetura
│   └── telemetria.html           # Interface do simulador de Interlagos
├── index.html                    # Página inicial
├── robots.txt                    # Diretrizes para motores de busca
└── sitemap.xml                   # Mapa do site para indexação