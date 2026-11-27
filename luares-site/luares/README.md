# Luares
App de música com catálogo da YouTube Data API e reprodução pela YouTube IFrame Player API.

## Rodar
1. Instale o Node 20+ e execute `npm install`.
2. Copie `.env.example` para `.env` e preencha (Supabase: Project Settings > API; YouTube: chave da Data API v3, veja abaixo).
3. No Supabase, abra SQL Editor e execute `supabase/schema.sql`.
4. `npm run dev` e abra o endereço mostrado.

## Etapa 1 (esta entrega)
Layout, sidebar recolhível, player global (play, pausa, anterior, próxima, posição, volume, aleatório, repetição), Início com músicas em alta, e todo o banco com RLS.
Próximas: busca, fila e curtidas; playlists, biblioteca, histórico e estatísticas; login, perfil e Jam.

## Etapa 2
Busca (músicas, artistas, álbuns, playlists, com histórico), páginas de artista/álbum/playlist, fila com arrastar e soltar, 'Tocar a seguir' e curtidas. Curtidas e histórico de busca ficam no navegador por enquanto; passam para o Supabase na etapa de login.

## Etapa 3
Playlists (criar, editar, excluir, reordenar, adicionar pelo botão + de cada música), biblioteca (playlists, curtidas, recentes; ordenar e grade/lista), histórico por período e estatísticas calculadas do histórico real. Uma reprodução só é contada após 30 s ouvidos (ou metade da faixa); ficam no histórico as escutas a partir de 5 s. Dados no navegador até a etapa de login.

## Etapa 4
Login (e-mail e senha), perfil (nome, foto, privacidade) e Luares Jam. Ao entrar, curtidas, playlists e histórico passam a ser salvos no Supabase (os dados locais existentes sobem na primeira vez). Execute de novo `supabase/schema.sql` (a parte final é nova). Em Authentication > Providers, e-mail precisa estar ativo; para testar rápido, desative 'Confirm email'.
Jam: o anfitrião transmite música, posição e play/pause; os outros corrigem a diferença se passar de 1,5 s (a cada 4 s). O relógio dos aparelhos pode diferir um pouco, então a sincronia é aproximada.

## Troca de Audius para YouTube
- **Chave:** no Google Cloud, crie um projeto, ative a *YouTube Data API v3* e crie uma chave de API. Restrinja a chave a referenciadores HTTP (seu domínio e `localhost`), pois ela fica visível no navegador. Coloque em `VITE_YOUTUBE_API_KEY`.
- **Cota:** o padrão é 10.000 unidades por dia. Cada busca custa 200 (músicas + artistas/playlists), então dá para cerca de 50 buscas por dia; Início, artistas e playlists custam quase nada. Resultados repetidos ficam em cache.
- **Reprodução:** o player do YouTube roda num iframe fora da tela (`src/lib/ytplayer.ts`). Só tocam vídeos que o dono permite incorporar; os outros mostram um aviso e você pode passar para a próxima.
- **Dados antigos:** curtidas, playlists e histórico salvos com IDs da Audius continuam aparecendo, mas não tocam (aparece um aviso). Busque a música de novo para recolocá-la.
- **Álbuns:** o YouTube não separa álbuns de playlists; são tratados como álbum as playlists cujo nome começa com "Album -".

## Publicar o site (Vercel, grátis)
1. Crie um repositório no GitHub e envie a pasta (o `.env` não vai junto, o `.gitignore` bloqueia).
2. Em vercel.com, entre com o GitHub, clique em **Add New > Project** e importe o repositório. O Vercel detecta o Vite sozinho.
3. Em **Environment Variables**, adicione: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_YOUTUBE_API_KEY` e `VITE_YOUTUBE_REGION` (valores iguais aos do seu `.env`).
4. Clique em **Deploy**. Você recebe um link como `https://luares.vercel.app`.
5. Depois do deploy:
   - Google Cloud > Credenciais > sua chave > Restrições de aplicativo > Sites: adicione `https://SEU-LINK/*`.
   - Supabase > Authentication > URL Configuration: coloque `https://SEU-LINK` em *Site URL* e em *Redirect URLs*.
6. O site é instalável (PWA): no Chrome, ícone de instalar na barra de endereço; no celular, "Adicionar à tela inicial".

Alternativa sem GitHub: `npm run build` e arraste a pasta `dist` em app.netlify.com/drop (as variáveis são embutidas no build, então rode o build com o `.env` preenchido).
