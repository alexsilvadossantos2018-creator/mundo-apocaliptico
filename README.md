# Mundo Apocalíptico — Episódio 1 em código

O mesmo modelo do vídeo (pixel art vertical 9:16, cenas sincronizadas com o texto),
recriado **só com código**: HTML + CSS + JavaScript desenhando tudo num `<canvas>`.
Nenhuma imagem gerada é usada — céu, aurora verde, praça, fonte, rádio e os
personagens (Rafael, Mara, Alice, Seu Otávio, Dona Lúcia e Enzo) são desenhados
pixel a pixel pelo `app.js`.

## Como rodar no seu computador/celular

1. Baixe esta pasta.
2. Abra o arquivo `index.html` no navegador (dois cliques).
3. Aperte **▶ Assistir**. As 4 cenas passam sincronizadas com as legendas,
   nos mesmos tempos da narração do vídeo (2min33s no total).
4. A narração com a voz grossa (`narracao.mp3`) toca junto ao apertar
   **▶ Assistir**, sincronizada com cenas e legendas. Dá para desligar no
   botão de narração e acelerar em 2x/4x.

> Se o navegador bloquear algo ao abrir o arquivo direto, rode um servidorzinho:
> `python3 -m http.server` nesta pasta e abra `http://localhost:8000`.

## Como publicar no GitHub Pages (grátis)

1. Crie uma conta em https://github.com (se ainda não tiver).
2. Clique em **New repository**, nomeie ex.: `mundo-apocaliptico`, marque **Public**
   e crie o repositório.
3. Envie estes arquivos (`index.html`, `style.css`, `app.js`, `README.md`) —
   pelo botão **uploading an existing file** na página do repositório, ou por git:

   ```bash
   git remote add origin https://github.com/SEU-USUARIO/mundo-apocaliptico.git
   git branch -M main
   git push -u origin main
   ```

4. No repositório, vá em **Settings → Pages**, em *Branch* escolha `main` e
   clique em **Save**.
5. Em ~1 minuto o episódio fica no ar em
   `https://SEU-USUARIO.github.io/mundo-apocaliptico/` — link pronto para
   compartilhar nas redes sociais.

## Estrutura

- `index.html` — página e controles
- `style.css` — visual (tela vertical 9:16 estilo celular)
- `app.js` — linha do tempo das 26 frases + desenho pixel art das 4 cenas

Para fazer o Episódio 2, basta trocar as frases/durações no topo do `app.js`
e desenhar as cenas novas nas funções `draw()`.
