import type { IntlLang } from "./lang";

/**
 * 영어·일본어 소개·문의·약관·개인정보처리방침. `## 제목`, `- 목록`, [글자](주소) 만 써요.
 * {name} {url} {n} {email} {phone} {company} {ceo} {biz} {policy} {privacy} {updated} 는 실제 값으로 바뀌어요.
 * 한국어 원문(app/(ko-noads)/terms, privacy)을 고치면 여기도 같이 고쳐 주세요. 해석이 다르면 한국어가 기준이에요.
 */
export type Doc = { title: string; description: string; body: string };
export const DOCS: Record<IntlLang, Record<"about" | "contact" | "terms" | "privacy", Doc>> = {
  en: {
    about: {
      title: "About",
      description: "{name} is a collection of free online mini games you play right in your browser, with no download or sign-up. Learn why it was made and how it works.",
      body: `{name} is a collection of {n} free mini games for short breaks: retro arcade games, board games, puzzles, mind games, one-minute snack games and quizzes. Everything runs in the browser on PCs and phones.
## Why we made it
Installing an app and signing up just to play for a few minutes is a chore. Here you open a page and start right away, with one game on the screen at a time. We also take care that ads and pop-ups never cover a game.
## How the games are made
- In board games such as chess, checkers, mancala and Janggi, the computer really calculates its moves, so its strength changes with the level.
- Minesweeper, nonograms, Make 10 and the 15 Puzzle only give you boards that can be solved without guessing.
- Sudoku, mazes and Spot the Difference are generated fresh each time. Every sudoku is checked to have exactly one solution.
- Music and sound effects are original and played live by your browser. You can turn each one off below the game.
- The site was first made in Korean. Quizzes and word games in English use questions and words prepared in English, and games that only work in Korean are left out.
- Janggi, Alkkagi and the Korean Vocabulary Quiz are here for people who want to enjoy Korean games and language.
## How the site is run
- All games are free, with no sign-up and no app to install.
- Best scores and records stay in your own browser and are never sent to us. They carry over when you switch languages.
- Google AdSense ads may be shown to cover running costs. They are kept away from game boards and controls.
- We welcome problem reports and game ideas, and we keep fixing and adding games.
## Who made it
{name} is planned, made and run by Jace. For problem reports, ideas and partnerships, write to [{email}](mailto:{email}) or see the [Contact](/contact) page.
Last updated: {updated}`,
    },
    contact: {
      title: "Contact",
      description: "How to contact {name} about problems, game ideas, advertising, partnerships and privacy.",
      body: `If something isn't working or you have a question, please let us know. Your feedback helps us fix games and make new ones.
## How to reach us
- Email: [{email}](mailto:{email}) (problems, game ideas, advertising and partnerships, privacy, copyright)
- Phone: [{phone}](tel:{phone}) (Korea, weekdays 10:00–18:00 KST, Korean)
## Who runs the site
- Company: {company} (Hiddenhere)
- Representative: {ceo}
- Business registration number (Korea): {biz}
## Helpful details when reporting a problem
- Which game it was (for example, Sudoku on Hard)
- Your device and browser (for example, Safari on iPhone or Chrome on Windows)
- What you did before the problem, and any message on the screen
## When you will hear back
We usually reply within three business days. Game ideas may be added in a future update.
For details see our [Privacy Policy](/privacy) and [Terms of Use](/terms).`,
    },
    terms: {
      title: "Terms of Use",
      description: "Terms for using {name}: the service, copyright, advertising and liability.",
      body: `**This is a translation provided for convenience. The Korean version is the governing text, and it prevails if there is any difference. [Read the Korean original](ko:/terms).**
These terms set out the conditions for using the free online mini game service {name} (the "Site", {url}), run by {company} (the "Company"). By using the Site, you agree to these terms.
## 1. The service
The Site offers free puzzle, word, arcade, board and brain games that you can play in a web browser without signing up. Game records are saved only in the browser on your device.
## 2. Your responsibilities
- Use the Site in a normal way, and do not disrupt it by sending excessive requests with automated tools.
- Do not copy, distribute or commercially use the Site's content without permission.
- Do not influence ads by improper means, such as clicking them repeatedly.
## 3. Copyright
The Company ({company}) holds the rights to the games, questions, guides and design on the Site. You are free to use them for personal study and enjoyment, and to share links that credit the source.
## 4. Advertising
The Site may show third-party ads, such as Google AdSense, to cover running costs. Advertisers are responsible for the content of their ads and for the products and services they offer. See the [Privacy Policy](/privacy) for more about ads and cookies.
## 5. Changes and interruptions
The Company may add, change or end games and content to improve the service. The Site may stop for a time because of maintenance or a fault. If you clear your browser storage, the records saved on your device are deleted too.
## 6. Liability
The Site is provided free of charge. To the extent permitted by law, we are not liable for game results, lost records or indirect damage arising from use of the Site. Measurements such as the Reaction Time Test depend on your device and are for reference only.
## 7. Changes to these terms
If these terms change, the changes and their effective date will be posted on this page.
## 8. Contact
Send questions about these terms to [{email}](mailto:{email}) or use the [Contact](/contact) page.
Company: {company} | Representative: {ceo} | Business registration number: {biz} | Phone: {phone} | Email: {email} | Effective date: {policy}`,
    },
    privacy: {
      title: "Privacy Policy",
      description: "How {name} handles personal information, browser storage, Google AdSense ads and cookies, and how to turn off personalized ads.",
      body: `**This is a translation provided for convenience. The Korean version is the governing text, and it prevails if there is any difference. [Read the Korean original](ko:/privacy).**
{name} (the "Site"), run by {company} (the "Company"), values your personal information and follows the Personal Information Protection Act of Korea and other applicable laws. This policy explains what information the Site handles and how.
## 1. Personal information we collect
The Site has no sign-up and does not ask for or collect personal information such as your name, email address or phone number. However, our hosting service (Cloudflare) may automatically keep access logs, such as IP address, browser type and time of access, for security and stable operation.
If you email us a question or a problem report, we receive your email address and message so that we can reply. We use them only to reply and to fix problems, and delete them within one year after the matter is closed. If the law requires us to keep them, we keep them only for that period.
## 2. Browser storage (localStorage)
Game information such as best scores, streaks, daily puzzle results, unfinished boards, monsters you are raising and sound settings is saved only in your browser and is not sent to a server. Backup codes made on [My records](/my) are also created only on your device. You can delete all of this at any time by clearing the site's data in your browser settings.
## 2-1. Visit statistics (Cloudflare Web Analytics)
- We use Cloudflare Web Analytics to count visits and improve the service.
- It does not use cookies or browser storage, and it does not identify you or track you on other sites.
- We only see totals that cannot identify a person, such as page addresses, referrers, browser and device types, countries and page loading speed. See [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) and the [Cloudflare Privacy Policy](https://www.cloudflare.com/privacypolicy/) for details.
## 2-2. Our own visit counting (from December 30, 2026)
We count visits with a tool made by the Company, to make the pages easier to use.
- What is counted: the address of the page viewed (after "?", only utm values that mark ads), the site you came from and any search words it passed on, viewing time and scroll depth, screen size group (phone, tablet or computer), whether a game was started, and cursor and touch positions combined with those of many people into counts per grid cell.
- What is not collected: cookies, IP addresses, names, email addresses or anything you type. Individual cursor paths are not stored either.
- What stays on your device: a random value used for one day only, and the date of your last visit (browser storage). They are used only to count whether you came back on another day.
- Retention: on Cloudflare servers, visit counts are deleted after about 6 months and position counts after about 3 months.
- Opting out: [turn off counting](ko:/#jdoff) or switch on your browser's opt-out signal (GPC), and this device will not be counted.
## 3. Ads and cookies
- The Site may show ads through Google AdSense.
- Third-party vendors, including Google, may use cookies to serve ads based on your visits to this and other websites.
- Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this Site and other sites on the Internet.
- You can turn off personalized ads in [Google Ads Settings](https://adssettings.google.com), and opt out of some third-party vendors' cookies for personalized ads at [www.aboutads.info](https://www.aboutads.info/choices/).
- See [Google's partner site policy](https://policies.google.com/technologies/partner-sites) for how Google uses information in ads.
- You can refuse or delete cookies in your browser settings. The games still work if you refuse cookies.
## 4. Sharing with third parties
The Site does not store your personal information itself, so it does not provide or sell it to third parties.
## 5. Children's privacy
The Site does not directly collect personal information from anyone, including children under 14.
## 6. Privacy officer and contact
- Privacy officer: {company} (representative {ceo})
- Email: [{email}](mailto:{email})
- Phone: [{phone}](tel:{phone})
In Korea, you can also report or seek advice on privacy violations from the Personal Information Dispute Mediation Committee (1833-6972) or the Privacy Violation Report Center (118).
## 7. Changes to this policy
If this policy changes, the changes and their effective date will be posted on this page. For the conditions of use, see the [Terms of Use](/terms).
Company: {company} | Representative: {ceo} | Business registration number: {biz} | Effective date: {privacy}`,
    },
  },
  ja: {
    about: {
      title: "サイト紹介",
      description: "{name}は、インストールも登録も不要でブラウザーからすぐ遊べる無料ミニゲーム集です。作った理由と運営方針をご紹介します。",
      body: `{name}は、休憩時間に気軽に遊べる無料ミニゲームを{n}種類集めたサイトです。懐かしいゲーム、アーケード、ボードゲーム、パズル、頭脳戦、1分で終わるスナックゲーム、クイズを、PCとスマートフォンのブラウザーですぐに楽しめます。
## 作った理由
短い休憩にゲームを1つ遊ぶためだけに、アプリを入れて登録するのは面倒です。このサイトはページを開けばすぐに始まり、1つの画面で1つのゲームに集中できます。広告やポップアップがゲームを隠さないようにも気を配っています。
## ゲームの作り方
- チェス・チェッカー・マンカラ・韓国将棋などのコンピューターは、実際に手を計算するため、難易度で強さが変わります。
- マインスイーパー・ノノグラム・メイク10・15パズルは、勘に頼らず解ける盤面だけを出します。
- ナンプレ・迷路・間違い探しは毎回新しく作られます。ナンプレは答えが1つだけかどうかを自動で確認しています。
- BGMと効果音はすべてオリジナルで、ブラウザーがその場で演奏します。ゲームの下でそれぞれオフにできます。
- もとは韓国語で作られたサイトです。日本語版のクイズと言葉のゲームには日本語で用意した問題と言葉を使い、韓国語でしか遊べないゲームは外しています。
- 韓国将棋、碁石はじき、韓国語単語クイズは、韓国の遊びや言葉に親しみたい方のために入れています。
## 運営方針
- すべてのゲームが無料で、会員登録もアプリのインストールも必要ありません。
- 最高記録や戦績はお使いのブラウザーにだけ保存され、サーバーには送られません。言語を切り替えても引き継がれます。
- 運営費のためにGoogle AdSenseの広告を表示することがあります。ゲームの盤面や操作ボタンから離れた場所にだけ置きます。
- 不具合の報告やゲームのご提案を受け、改善と追加を続けています。
## 作った人
{name}は、Jaceが企画・制作・運営しています。不具合の報告、ご提案、提携のご相談は[{email}](mailto:{email})または[お問い合わせ](/contact)ページをご利用ください。
最終更新: {updated}`,
    },
    contact: {
      title: "お問い合わせ",
      description: "{name}の不具合の報告、ゲームのご提案、広告・提携、個人情報に関するお問い合わせ方法をご案内します。",
      body: `ご利用中に困ったことや気になることがありましたら、下の方法でお知らせください。いただいたご意見は、ゲームの改善と新しいゲーム作りに役立てます。
## 連絡方法
- メール: [{email}](mailto:{email})（不具合の報告、ゲームのご提案、広告・提携、個人情報、著作権）
- 電話: [{phone}](tel:{phone})（韓国、平日10:00〜18:00、韓国語）
## 運営会社
- 会社: {company}（ヒドゥンヒア）
- 代表者: {ceo}
- 韓国事業者登録番号: {biz}
## 不具合を報告するときに教えていただきたいこと
- どのゲームか（例: ナンプレのむずかしい）
- お使いの端末とブラウザー（例: iPhoneのSafari、WindowsのChrome）
- どのような操作をしたときに起きるか、画面に出たメッセージ
## 返信について
通常3営業日以内にご返信します。ゲームのご提案は、検討のうえ今後の更新に反映することがあります。
詳しくは[プライバシーポリシー](/privacy)と[利用規約](/terms)をご覧ください。`,
    },
    terms: {
      title: "利用規約",
      description: "{name}のご利用条件、著作権、広告、免責についての規約です。",
      body: `**この日本語版は、ご参考のための翻訳です。韓国語版が正式な規約であり、内容に違いがある場合は韓国語版が優先します。[韓国語の原文を読む](ko:/terms)**
この規約は、{company}（以下「会社」）が運営する{name}（以下「サイト」、{url}）が提供する無料オンラインミニゲームサービスのご利用条件を定めるものです。サイトを利用された時点で、この規約に同意いただいたものとみなします。
## 1. サービスの内容
サイトは、会員登録なしでブラウザーからすぐに楽しめるパズル・言葉・アーケード・ボード・頭脳ゲームを無料で提供します。ゲームの記録は、利用者の端末のブラウザーにだけ保存されます。
## 2. 利用者の義務
- サイトを通常の方法で利用し、自動化ツールで過度なリクエストを送るなど、サービスを妨げないでください。
- サイトのコンテンツを無断で複製・配布したり、商業的に利用したりしないでください。
- 広告を繰り返しクリックするなど、不正な方法で広告に影響を与えないでください。
## 3. 著作権
サイトのゲーム、問題、説明文、デザインに関する権利は、会社（{company}）にあります。個人的な学習や鑑賞のための利用と、出典を示したリンクの共有は自由に行えます。
## 4. 広告
サイトは、運営費のためにGoogle AdSenseなど第三者の広告を表示することがあります。広告の内容と、広告主が提供する商品・サービスについての責任は、その広告主にあります。広告とクッキーについて詳しくは[プライバシーポリシー](/privacy)をご覧ください。
## 5. サービスの変更と中断
会社は、よりよいサービスのためにゲームやコンテンツを追加・変更・終了することがあります。点検や障害のため、サービスが一時的に止まることがあります。ブラウザーの保存データを消すと、端末に保存された記録も消えます。
## 6. 免責
サイトは無料で提供されます。ゲームの結果、記録の消失、利用中に生じた間接的な損害について、法令が認める範囲で責任を負いません。反応速度テストなどの測定値は、端末の環境によって変わる参考の結果です。
## 7. 規約の変更
規約を変更するときは、このページで変更内容と施行日をお知らせします。
## 8. お問い合わせ
規約についてのお問い合わせは、[{email}](mailto:{email})または[お問い合わせ](/contact)ページの方法でお送りください。
会社: {company} | 代表者: {ceo} | 韓国事業者登録番号: {biz} | 連絡先: {phone} | メール: {email} | 施行日: {policy}`,
    },
    privacy: {
      title: "プライバシーポリシー",
      description: "{name}の個人情報の取り扱い、ブラウザーの保存データ、Google AdSenseの広告とクッキー、パーソナライズ広告の停止方法をご案内します。",
      body: `**この日本語版は、ご参考のための翻訳です。韓国語版が正式な方針であり、内容に違いがある場合は韓国語版が優先します。[韓国語の原文を読む](ko:/privacy)**
{company}（以下「会社」）が運営する{name}（以下「サイト」）は、利用者の個人情報を大切にし、韓国の「個人情報保護法」などの関係法令を守ります。この方針では、サイトがどのような情報をどのように扱うかをお知らせします。
## 1. 収集する個人情報
サイトには会員登録がなく、氏名・メールアドレス・電話番号などの個人情報を直接入力していただいたり収集したりすることはありません。ただし、サイトを運営するホスティングサービス（Cloudflare）は、セキュリティと安定した運営のために、IPアドレス、ブラウザーの種類、接続時刻などの接続記録を自動的に残すことがあります。
お問い合わせや不具合の報告をメールでお送りいただくと、返信のために送信者のメールアドレスと内容を受け取ります。この情報は返信と不具合の修正にだけ使い、対応が終わってから1年以内に削除します。法令により保管が必要な場合は、その期間だけ保管します。
## 2. ブラウザーの保存データ（localStorage）
最高記録、連続記録、今日のパズルの結果、途中の盤面、育てているキャラクター、音の設定などのゲーム情報は、利用者の端末のブラウザーにだけ保存され、サーバーには送信されません。[マイ記録](/my)で作るバックアップコードも、端末の中だけで作られます。ブラウザーの設定でサイトのデータを削除すれば、いつでも消せます。
## 2-1. 訪問統計（Cloudflare Web Analytics）
- サービス改善のため、Cloudflare Web Analyticsで訪問統計を集計します。
- クッキーやブラウザーの保存データは使わず、利用者を識別したり、ほかのサイトで追跡したりしません。
- 訪問したページのアドレス、参照元、ブラウザーと端末の種類、国、ページの読み込み速度などを、個人がわからない集計の形でだけ見ます。詳しくは[Cloudflare Web Analyticsの案内](https://www.cloudflare.com/web-analytics/)と[Cloudflareのプライバシーポリシー](https://www.cloudflare.com/privacypolicy/)をご覧ください。
## 2-2. 独自の訪問集計（2026年12月30日開始）
画面をより使いやすくするため、会社が自作したツールで訪問を集計します。
- 集計する項目: 見た画面のアドレス（「?」の後は広告を示すutmの値だけ）、訪問元のサイトとそのサイトから渡された検索語、画面を見た時間とスクロールの深さ、画面サイズの区分（スマートフォン・タブレット・パソコン）、ゲームを始めたかどうか、カーソルとタッチの位置を多くの人のものと合わせたマス単位の数
- 収集しないもの: クッキー、IPアドレス、氏名、メールアドレス、入力した内容。個人ごとのカーソルの動きも保存しません。
- 端末に残るもの: 1日だけ使うランダムな値と最後に訪問した日付（ブラウザーの保存データ）。別の日に再訪したかどうかを数えるためだけに使います。
- 保管: Cloudflareのサーバーで、訪問の集計は約6か月、位置の集計は約3か月後に削除します。
- 拒否: [集計をオフにする](ko:/#jdoff)を押すか、ブラウザーの追跡拒否信号（GPC）をオンにすると、この端末は集計されません。
## 3. 広告とクッキー
- サイトは、Google AdSenseを通じて広告を表示することがあります。
- Googleを含む第三者の広告配信事業者は、クッキーを使用して、利用者がこのサイトやほかのサイトを訪問した記録に基づいて広告を配信することがあります。
- Googleが広告クッキーを使用することにより、Googleとそのパートナーは、利用者のこのサイトやほかのサイトへの訪問記録に基づいた広告を表示できます。
- [Googleの広告設定](https://adssettings.google.com)でパーソナライズ広告をオフにでき、[www.aboutads.info](https://www.aboutads.info/choices/)で第三者配信事業者のパーソナライズ広告用クッキーを拒否できます。
- Googleが広告で情報を使用する方法は、[Googleのパートナーサイトに関するポリシー](https://policies.google.com/technologies/partner-sites)でご確認いただけます。
- ブラウザーの設定でクッキーを拒否または削除できます。拒否しても、ゲームはそのままご利用いただけます。
## 4. 個人情報の第三者提供
サイトは利用者の個人情報を直接保管していないため、第三者に提供したり販売したりすることはありません。
## 5. 子どもの個人情報
サイトは、14歳未満の子どもを含め、どなたの個人情報も直接収集しません。
## 6. 個人情報保護責任者とお問い合わせ
- 個人情報保護責任者: {company}（代表者 {ceo}）
- メール: [{email}](mailto:{email})
- 連絡先: [{phone}](tel:{phone})
韓国では、個人情報の侵害についての届け出や相談は、個人情報紛争調停委員会（1833-6972）、個人情報侵害申告センター（局番なし118）でも受け付けています。
## 7. 方針の変更
この方針を変更するときは、このページで変更内容と施行日をお知らせします。ご利用条件は[利用規約](/terms)をご覧ください。
会社: {company} | 代表者: {ceo} | 韓国事業者登録番号: {biz} | 施行日: {privacy}`,
    },
  },
};
