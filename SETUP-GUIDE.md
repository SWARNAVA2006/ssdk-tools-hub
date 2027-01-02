# SSDK Tools Hub: Admin Panel Setup Guide

Ekta computer lagbe. GitHub-er browser upload ekbare sudhu 100 ta file ney, ar ei project-e 400-r beshi file ache.

## A. GitHub-e file tola (ekbar)
1. github.com-e free account kholo. Settings theke two-factor authentication on koro.
2. desktop.github.com theke **GitHub Desktop** install kore login koro.
3. ssdk-full-final-code.zip file-ta ekta folder-e unzip koro.
4. GitHub Desktop: **File > New repository**. Name: `ssdk-tools-hub`. Create koro.
5. **Show in Explorer / Finder** diye khali repository folder-ta kholo. Unzip kora SOB file ei folder-er bhitore copy koro.
   `.pages.yml` ar `.gitignore` hidden thakte pare. Hidden files "show" kore nao (Mac: Cmd+Shift+. ). `.pages.yml` na gele admin panel kaaj korbe na.
6. Folder-er sorasori bhitore `build.js`, `site`, `content`, `.pages.yml` thakte hobe (arekta folder-er bhitore noy).
7. GitHub Desktop-e Summary-te `first upload` likhe **Commit**, tarpor **Publish repository**.
   "Keep this code private" on rakhte paro.

## B. Cloudflare Pages connect (ekbar)
1. Cloudflare dashboard > **Workers & Pages** > **Create application**.
2. Page-er niche Pages-er link ("Get started" / "Continue to Pages") > **Import an existing Git repository**.
3. GitHub connect koro. Sudhu `ssdk-tools-hub` repository-r access dao. Tarpor **Begin setup**.
4. Bosao:
   - Project name: `ssdk-tools-hub`
   - Framework preset: **None**
   - Build command: `node build.js`
   - Build output directory: `dist`
5. **Save and Deploy**.

- "Upload assets" / Direct Upload nibe na. Ota pore GitHub-e bodlano jay na.
- Site-er address `https://ssdk-tools-hub.pages.dev` na hoye onno kichu hole amake janao. Ei address site-er onek file-e lekha ache.
- Dashboard-er button-er naam bodlate pare.

## C. Admin panel (Pages CMS)
1. https://app.pagescms.org -e **GitHub diye sign in**.
2. GitHub App install korar shomoy **Only select repositories** thakle sudhu `ssdk-tools-hub` select koro.
3. `ssdk-tools-hub` repository kholo. Bam pashe **Tools** dekhbe.
4. Ei page-ta bookmark koro. Eta-i tomar admin panel.

## D. Prothom test
1. Tools-e **Discount Calculator** kholo.
2. **Hide this tool (draft)** off koro, **Show on home page** on ache kina dekho, tarpor **Save**.
3. Cloudflare-er **Deployments**-e build shesh howa porjonto opekkha koro.
4. Website refresh koro. Home page-e, Utility Tools-e ar search-e tool-ta thaka uchit.
5. Test hoye gele chaile abar hide koro.

## E. Notun tool add kora
1. Tools > notun entry add koro.
2. Tool name, icon, description, category dao.
3. Tool HTML ar Tool JavaScript box-e code paste koro. Save.

| Box | Ki hobe |
|---|---|
| Show on home page | on korle "Popular tools"-e dekhabe |
| Home page position | 1 = sobar age; khali = sheshe |
| Sub-category | purono heading-er naam thik-thak likhle sekhane jabe; notun naam likhle notun heading hobe. Je category-te sub-heading nei sekhane eta kaaj kore na |
| Hide this tool | on thakle website-e thakbe na |

- Tool name English-e lekho. Page-er address file name theke toiri hoy.
- Edit korar por file name bodlio na, tahole page-er address bodle jabe.
- Admin panel diye sudhu admin panel theke add kora tool edit kora jay. Ager 191 ta tool ekhane ashbe na.

## F. Claude-ke diye code banano
Ei lekha-ta copy kore tool-er naam bosiye dao:

> Amar SSDK Tools Hub-er admin panel-er jonno ekta "TOOL-ER NAAM" banao. English only. Browser-e cholbe, kono data baire pathabe na.
> Tool HTML, Tool CSS, Tool JavaScript alada code box-e dao.
> Rules: HTML-e sudhu bhitorer ongsho (html/head/body/script tag noy). Input-er age label. Button: class="btn", row: class="row". Button-er id="go".
> Page-e age thekei ache: $(id), run(buttonId, function) (throw Error('...') dile error message dekhay), stats($('out'), [['Label', value]]), msg(text), copyBtn(id) (button id = id+'Copy'), download(blob, filename).
> id="msg" ar id="out" template nije add kore. Ei nam-gulo (msg, out, $, run, stats, el, size, download) JavaScript-e notun kore banabe na.

## G. Kichu bhul hole
- Cloudflare-e build **failed** hole log-e `BUILD STOPPED` likhe kon file ar keno, ta dekhabe. Admin panel-e oi tool thik kore abar Save koro. Failed build live site bodlay na, tobe thik na kora porjonto porer kono change-o live hobe na.
- Build script sudhu JavaScript-er syntax dekhe. Calculator-er hisab thik kina ta dekhe na. Publish-er por nije test koro.
- Medical category-r tool-e disclaimer nije theke add hoy. Value ar formula official source theke verify korte hobe.
- Je code bujhcho na ba ochena jaygar code, paste korbe na. Ota tomar visitor-der browser-e cholbe.
- Contact form: `site/assets/js/site-config.js`-e Web3Forms key boshao, tarpor commit ar push koro.
- Computer-e age dekhte chaile (Node.js lagbe): `node build.js`, tarpor `dist` folder ekta local server diye kholo.

## H. Pore website update
`site/sw.js` muchbe na. Eta purono website-er cache muche dey.

Ami notun `site` folder dile repository-r sudhu `site` folder-ta replace korbe, tarpor Commit ar Push.
`content` folder-e hat debe na, tomar admin panel-er tool-gulo okhane thake.
Admin panel diye Save korar por computer-e kaaj shuru korar age GitHub Desktop-e **Fetch/Pull** koro.
