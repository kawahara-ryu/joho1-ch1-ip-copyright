/**
 * 知財鑑定ラボ_著作権とCCライセンス工房 — 共通テスト実戦演習＆全マシマシ (suite_exam.js)
 */
(function () {
    if (typeof LegoSuite === 'undefined') return;
    const sfx = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : { playClick() {}, playSuccess() {}, playHarisen() {} };
    let bonusScore = 0;

    const suite = LegoSuite.create({
        appId: 'ch1-ip-copyright',
        appTitle: '知財鑑定ラボ_著作権とCCライセンス工房',
        unitTitle: '知的財産権・著作権＆CCライセンス',
        shortUnit: '知財＆著作権',
        chapter: 1,
        charName: '知財鑑定教授＆パクリ猫',
        mascotSrc: './lab_professor.jpg',
        mascotQuote: '著作権は出願不要の「無方式主義」、保護期間は死後70年！CCの4記号も図で丸暗記ニャ！',
        passcode: '知財の盾とAI時代の公正引用で未来を拓くニャ',
        sound: sfx,
        getScore: () => bonusScore,
        addScore: (pts) => { bonusScore += pts; },
        jobLadder: [
            { minScore: 0, title: '時給1,100円 鑑定助手猫' },
            { minScore: 800, title: 'CCライセンス審査官' },
            { minScore: 1800, title: '知的財産権 主任弁理士' },
            { minScore: 3000, title: '名誉コタツ知財総長' }
        ],
        epithets: ['無方式主義を見抜く知財鑑定官', 'CCの4記号を秒で解読する匠', '公正引用のルール守護猫'],
        cramFormulas: [
            { head: '① 産業財産権(出願必要) vs 著作権', body: '特許(20年)・実用新案(10年)・意匠(25年)・商標(10年更新可)＝出願登録必要！ 著作権＝無方式主義(死後70年)！' },
            { head: '② 著作者人格権 vs 著作権(財産権)', body: '人格権(公表・氏名表示・同一性保持)＝譲渡・相続不可！ ／ 財産権(複製・公衆送信等)＝譲渡・相続可！' },
            { head: '③ 権利制限（私的複製＆引用）', body: '私的複製＝家庭内OK(違法アップロードの承知DLはNG!) ／ 引用＝主従関係・明確区分・出典明記・必然性！' },
            { head: '④ クリエイティブ・コモンズ(CC)4記号', body: 'BY(表示) ／ NC(非営利) ／ ND(改変禁止) ／ SA(継承：同じ条件で共有)！' }
        ],
        diagnoseMistake: (q, txt) => {
            if (txt.includes('出願') || txt.includes('50年')) {
                return { id: 'cp_term', name: '著作権出願・期間ズレ症候群', tip: '著作権は創作した瞬間に自動発生（無方式主義）、保護期間は原則「著作者の死後70年」！' };
            }
            if (txt.includes('SA') || txt.includes('ND') || txt.includes('NC')) {
                return { id: 'cc_mix', name: 'CCライセンス4記号あべこべ症候群', tip: 'BY=クレジット表示、NC=非営利、ND=改変禁止、SA=同じ条件で継承！' };
            }
            return { id: 'ip_core', name: '産業財産権4種ごっちゃ症候群', tip: '特許＝高度な発明(20年)、実用新案＝物品の考案(10年)、意匠＝デザイン(25年)、商標＝ロゴ(10年更新可)！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：知的財産権ツリー・産業財産権4種＆著作権',
                badge: '知財分類SVG図・保護期間比較表（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：出願必要 vs 無方式主義', body: '産業財産権4種＝特許庁へ出願登録が必要 ／ <b>著作権</b>＝作った瞬間に自動発生（<b>無方式主義</b>）！' },
                    { head: 'STEP 2：保護期間まとめ', body: '特許20年・実用新案10年・意匠25年・商標10年(<b>更新可</b>)・著作権＝<b>死後70年</b>！' },
                    { head: 'STEP 3：人格権 vs 財産権', body: '<b>著作者人格権</b>は一身専属で譲渡不可！<b>著作権(財産権)</b>は譲渡・相続OK！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        人間の知的創造活動の成果を守る権利を <strong>図1</strong> のとおり知的財産権という。特許庁への出願・登録が必要な「産業財産権」と、創作した瞬間に手続き不要で自動発生する <span class="ls-blank-chip" id="ls-chip-0">ア</span> （<span class="ls-blank-chip" id="ls-chip-1">イ</span> という原則）の2本柱からなる。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🌳 図1：知的財産権の体系ツリー ＆ 表1：産業財産権4種＋著作権 比較表</div>
                        <div class="ls-img-figure">
                            <img src="./lab_professor.jpg" alt="知財鑑定ラボ教授" class="ls-img-thumb">
                            <div class="ls-svg-dark">
                                <svg viewBox="0 0 340 94" role="img" aria-label="知的財産権ツリー">
                                    <rect x="96" y="4" width="148" height="22" rx="5" fill="#FACC15"/>
                                    <text x="170" y="19" fill="#060D1A" font-size="10" font-weight="900" text-anchor="middle">知的財産権</text>
                                    <line x1="130" y1="26" x2="86" y2="42" stroke="#38BDF8" stroke-width="1.8"/>
                                    <line x1="210" y1="26" x2="254" y2="42" stroke="#34D399" stroke-width="1.8"/>
                                    <rect x="8" y="42" width="156" height="46" rx="6" fill="rgba(56,189,248,0.18)" stroke="#38BDF8"/>
                                    <text x="86" y="58" fill="#A5F3FC" font-size="9.5" font-weight="900" text-anchor="middle">産業財産権（出願登録が必要）</text>
                                    <text x="86" y="76" fill="#FFFFFF" font-size="8.5" font-weight="800" text-anchor="middle">特許・実用新案・［ウ］・［エ］</text>
                                    <rect x="176" y="42" width="156" height="46" rx="6" fill="rgba(52,211,153,0.18)" stroke="#34D399"/>
                                    <text x="254" y="58" fill="#A7F3D0" font-size="9.5" font-weight="900" text-anchor="middle">［ア］（出願不要：［イ］）</text>
                                    <text x="254" y="76" fill="#FFFFFF" font-size="8.5" font-weight="800" text-anchor="middle">人格権(譲渡不可)＋財産権(［オ］)</text>
                                </svg>
                            </div>
                        </div>
                        <table class="ls-table" style="margin-top:6px;">
                            <thead><tr><th>権利名</th><th>保護対象</th><th>保護期間</th></tr></thead>
                            <tbody>
                                <tr><td>特許権</td><td>高度な技術的発明</td><td>出願から20年</td></tr>
                                <tr><td>実用新案権</td><td>物品の形状等の考案</td><td>出願から10年</td></tr>
                                <tr><td class="hl-blank">［ウ］</td><td>物品・画面等のデザイン</td><td>出願から25年</td></tr>
                                <tr><td class="hl-blank">［エ］</td><td>商品・サービスのロゴやネーミング</td><td>登録から10年（更新で半永久可！）</td></tr>
                                <tr><td>著作権（財産権）</td><td>文章・音楽・絵画・プログラム等</td><td class="hl-blank">原則 著作者の［オ］</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>のとおり、製品のデザインを守る権利を <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 、商品ロゴやブランド名を守り更新により半永久的に維持できる権利を <span class="ls-blank-chip" id="ls-chip-3">エ</span> という。また、著作権（財産権）の保護期間は原則として著作者の <span class="ls-blank-chip" id="ls-chip-4">オ</span> までである。
                    </p>
                    <p class="ls-passage-text">
                        なお、著作者の気持ちや名誉を守る <span class="ls-blank-chip" id="ls-chip-5">カ</span> （氏名表示権・同一性保持権など）は他人に譲渡できない。また、権利者が不明な作品でも勝手にネット公開できず、著作物をネットで送信可能にする行為には財産権のうち <span class="ls-blank-chip" id="ls-chip-6">キ</span> の許諾が必要である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：創作と同時に自動発生する権利（図1右）', opts: ['著作権', '特許権', '意匠権', '商標権'], ans: 0, hint: '小説・イラスト・音楽・プログラムを書いた瞬間に発生する権利！', exp: '創作と同時に発生する権利が<strong>著作権</strong>です。' },
                    { label: 'イ', title: '空欄［イ］：著作権が出願や登録なしで発生する原則', opts: ['無方式主義', '先願登録主義', '完全公開主義', '審査必須主義'], ans: 0, hint: '特別な手続き（方式）が「無い」まま発生する原則！', exp: '出願・登録不要で自動発生する原則を<strong>無方式主義</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：物品やアプリ画面のデザインを守る産業財産権（表1）', opts: ['意匠権', '特許権', '実用新案権', '肖像権'], ans: 0, hint: 'デザイン＝「意匠」！出願から25年間保護される！', exp: '物品やGUI画面のデザインを保護する権利が<strong>意匠権</strong>です。' },
                    { label: 'エ', title: '空欄［エ］：ロゴやブランド名を守り更新で半永久維持できる権利', opts: ['商標権', '特許権', '意匠権', '著作権'], ans: 0, hint: 'トレードマーク（®や™）を守る権利！10年ごとに更新OK！', exp: 'ロゴやネーミングを守り更新可能なのが<strong>商標権</strong>です。' },
                    { label: 'オ', title: '空欄［オ］：著作権（財産権）の原則的な保護期間', opts: ['死後70年', '死後50年', '創作後20年', '出願後10年'], ans: 0, hint: '2018年改正で50年から延長された現行の保護期間は？', exp: '現行法では原則として著作者の<strong>死後70年</strong>まで保護されます。' },
                    { label: 'カ', title: '空欄［カ］：他人に譲渡・相続できない著作者の権利', opts: ['著作者人格権', '著作財産権', '著作隣接権', '産業財産権'], ans: 0, hint: '著作者本人の「人格」に結びついた権利（公表権・氏名表示権・同一性保持権）！', exp: '譲渡・相続できない一身専属の権利を<strong>著作者人格権</strong>といいます。' },
                    { label: 'キ', title: '空欄［キ］：著作物をSNSやWebへアップロードする際に関わる支分権', opts: ['公衆送信権', '貸与専用権', '展示専用権', '譲渡専用権'], ans: 0, hint: '不特定多数（公衆）へネットワーク送信する権利！', exp: 'WebやSNSへ公開・送信する権利は<strong>公衆送信権</strong>です。' }
                ]
            },
            {
                shortName: '類題2（応用）：適法引用の要件＆CCライセンス4記号の解読',
                badge: 'CC4記号SVGアイコン・利用判定表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：私的複製＆違法DL禁止', body: '家庭内コピー＝<b>私的複製</b>OK！ただし「違法アップロードと知りながらダウンロード」は違法！' },
                    { head: 'STEP 2：適法引用の4要件', body: '①自分の文が主・引用が従（<b>主従関係</b>）②カギ括弧等で<b>明確区分</b> ③<b>出典明記</b> ④必然性＆改変禁止！' },
                    { head: 'STEP 3：CC4記号', body: '<b>BY</b>=表示 / <b>NC</b>=非営利 / <b>ND</b>=改変禁止 / <b>SA</b>=継承（同じ条件で再公開）！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        著作権法には、一定の条件のもとで許諾なく利用できる「権利制限規定」がある。家庭内など限られた範囲で楽しむコピーは <span class="ls-blank-chip" id="ls-chip-0">ア</span> として認められるが、違法にアップロードされた漫画や音楽と知りながらダウンロードする行為は違法である。また、レポートで他人の文章を許諾なく載せる「引用」が適法になるための条件は <strong>表1</strong> のとおり <span class="ls-blank-chip" id="ls-chip-1">イ</span> が必要である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">📜 表1：適法な「引用」4要件チェック ＆ 図1：クリエイティブ・コモンズ（CC）4記号</div>
                        <table class="ls-table" style="margin-bottom:6px;">
                            <thead><tr><th>チェック項目</th><th>OKな引用（適法）</th><th>NGな引用（著作権侵害！）</th></tr></thead>
                            <tbody>
                                <tr><td><b>主従関係・区分</b></td><td class="hl-blank">［イ］（自説が主・引用が従＋明確区分＋出典）</td><td>他人の文章ばかりコピペし境界が曖昧</td></tr>
                            </tbody>
                        </table>
                        <div class="ls-svg-dark">
                            <svg viewBox="0 0 460 76" role="img" aria-label="CCライセンス4記号アイコン">
                                <g transform="translate(8,8)">
                                    <rect width="102" height="60" rx="8" fill="#0F172A" stroke="#38BDF8" stroke-width="1.5"/>
                                    <circle cx="24" cy="30" r="15" fill="#38BDF8"/><text x="24" y="34" fill="#060D1A" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">BY</text>
                                    <text x="68" y="26" fill="#FEF08A" font-size="9.5" font-weight="900" text-anchor="middle">表示［ウ］</text>
                                    <text x="68" y="44" fill="#CBD5E1" font-size="8" text-anchor="middle">作者名を表示</text>
                                </g>
                                <g transform="translate(122,8)">
                                    <rect width="102" height="60" rx="8" fill="#0F172A" stroke="#FACC15" stroke-width="1.5"/>
                                    <circle cx="24" cy="30" r="15" fill="#FACC15"/><text x="24" y="34" fill="#060D1A" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">NC</text>
                                    <text x="68" y="26" fill="#FEF08A" font-size="9.5" font-weight="900" text-anchor="middle">非営利［エ］</text>
                                    <text x="68" y="44" fill="#CBD5E1" font-size="8" text-anchor="middle">営利目的NG</text>
                                </g>
                                <g transform="translate(236,8)">
                                    <rect width="102" height="60" rx="8" fill="#0F172A" stroke="#FB7185" stroke-width="1.5"/>
                                    <circle cx="24" cy="30" r="15" fill="#FB7185"/><text x="24" y="34" fill="#060D1A" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">ND</text>
                                    <text x="68" y="26" fill="#FECDD3" font-size="9.5" font-weight="900" text-anchor="middle">改変禁止</text>
                                    <text x="68" y="44" fill="#CBD5E1" font-size="8" text-anchor="middle">加工・編集NG</text>
                                </g>
                                <g transform="translate(350,8)">
                                    <rect width="102" height="60" rx="8" fill="#0F172A" stroke="#34D399" stroke-width="1.5"/>
                                    <circle cx="24" cy="30" r="15" fill="#34D399"/><text x="24" y="34" fill="#060D1A" font-family="JetBrains Mono" font-size="11" font-weight="900" text-anchor="middle">SA</text>
                                    <text x="68" y="26" fill="#A7F3D0" font-size="9.5" font-weight="900" text-anchor="middle">継承［オ］</text>
                                    <text x="68" y="44" fill="#CBD5E1" font-size="8" text-anchor="middle">同条件で公開</text>
                                </g>
                            </svg>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        近年は、作者が「この条件を守れば使ってよい」とあらかじめ示す <strong>図1</strong> のクリエイティブ・コモンズ（CC）ライセンスが普及している。<code>BY</code> は <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 、<code>NC</code> は <span class="ls-blank-chip" id="ls-chip-3">エ</span> 、<code>SA</code> は改変後の作品を元の作品と同じCC条件で公開する <span class="ls-blank-chip" id="ls-chip-4">オ</span> を意味する。したがって <code>CC BY-NC-ND</code> が付いたイラストについて正しい利用法は <span class="ls-blank-chip" id="ls-chip-5">カ</span> である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：家庭内など限られた範囲での許諾不要なコピー', opts: ['私的使用のための複製', '商用利用のための転載', '公衆送信のための公開', '翻案による二次創作'], ans: 0, hint: '個人的・家庭内の「私的使用」に限って認められる複製！', exp: '家庭内など限られた範囲でのコピーは<strong>私的使用のための複製（私的複製）</strong>として認められます。' },
                    { label: 'イ', title: '空欄［イ］：適法な「引用」として認められるための必須要件（表1）', opts: ['明確な区分・主従関係・出典明記', '引用部分の自由な書き換えと省略', '引用が文章の9割以上を占めること', '出典を隠して自分の意見に混ぜる'], ans: 0, hint: '自分の文章が「主」・引用が「従」、カギ括弧等で区分、出典明記、改変しない！', exp: '<strong>明確な区分・主従関係・出典明記</strong>（＋引用の必然性・改変禁止）が適法引用の要件です。' },
                    { label: 'ウ', title: '空欄［ウ］：図1のCC記号「BY」が求める条件', opts: ['クレジット（作者名）表示', '営利目的での利用禁止', '作品の加工や改変を禁止', '同じライセンスでの継承'], ans: 0, hint: '英語の「By 〇〇（作者名）」を明記するルール！', exp: '<code>BY</code> は原著作者の<strong>クレジット（作者名）表示</strong>を求める条件です。' },
                    { label: 'エ', title: '空欄［エ］：図1のCC記号「NC」が求める条件', opts: ['非営利（商用利用の禁止）', '作品の改変や編集を禁止', '作者名のクレジットを表示', '有料販売のみを許可する'], ans: 0, hint: 'Non-Commercial（非商業＝お金儲けNG）の略！', exp: '<code>NC</code> は<strong>非営利（商用利用禁止）</strong>を意味します。' },
                    { label: 'オ', title: '空欄［オ］：図1のCC記号「SA」が求める条件', opts: ['継承（同じ条件での共有）', '改変禁止（加工を認めない）', '表示不要（作者名を省略可）', '期間終了（パブリック化）'], ans: 0, hint: 'ShareAlike（同じ条件でシェア＝継承）の略！', exp: '<code>SA</code> は改変物を元と同じライセンス条件で公開する<strong>継承</strong>を意味します。' },
                    { label: 'カ', title: '空欄［カ］：「CC BY-NC-ND」のイラストの正しい利用法', opts: ['作者明記・非営利・改変せず利用', '作者明記・改変してグッズを販売', '作者省略・非営利で色を変えて利用', '非営利なら自由に切り抜いて加工'], ans: 0, hint: 'BY(表示)＋NC(非営利)＋ND(改変禁止)の3つ全部を守るものはどれ？', exp: 'BY(表示)・NC(非営利)・ND(改変禁止)すべてを満たす<strong>作者明記・非営利・改変せず利用</strong>が正解！' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'ip-rp1', tab: '答案1：著作権の出願？', student: '🐱 パクリ猫（反省中）の答案',
                intro: '著作権の発生タイミングについて大勘違いしているニャ！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '特許権や商標権などの産業財産権は特許庁へ出願して登録が必要ニャ。', isWrong: false },
                    { text: '同じように著作権も特許庁へ出願して審査に合格しないと発生しないニャ！', isWrong: true },
                    { text: '著作権の保護期間は原則として著作者の死後70年ニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 著作権の原則をズバッと教えよう！',
                tsukkomiOpts: ['著作権は無方式主義！創作した瞬間に手続き不要で自動発生するよ！', '著作権はSNSに1,000いいねが付いた瞬間に発生するよ！', '著作権は文化庁へ申請料を払って登録した作品だけに発生するよ！'],
                tsukkomiAns: 0,
                diag: { id: 'cp_term', name: '無方式主義わすれ症候群', tip: '産業財産権＝出願必須、著作権＝無方式主義（作った瞬間に自動発生）！' },
                exp: '著作権は<strong>無方式主義</strong>なので、ノートに描いた絵でも創作した瞬間に自動発生します！'
            },
            {
                id: 'ip-rp2', tab: '答案2：CC BY-NDの加工', student: '🐱 パクリ猫（ハサミ装備）の答案',
                intro: 'CCライセンスの記号「ND」の意味を取り違えているニャ！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: 'クリエイティブ・コモンズは作者が利用条件を4つの記号で示す仕組みニャ。', isWrong: false },
                    { text: 'CC BY-ND の画像は作者名さえ書けば自由に切り抜いて文字を書き換えてよいニャ！', isWrong: true },
                    { text: 'NC が付いている場合は商用利用（営利目的）が禁止されているニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 「ND」の正しい意味で論破せよ！',
                tsukkomiOpts: ['NDは改変禁止(NoDerivatives)！切り抜きや書き換えはNGだよ！', 'NDは非営利(Non-Commercial)だから無料なら改変OKだよ！', 'NDは作者名省略OKという意味だから名前も消せるよ！'],
                tsukkomiAns: 0,
                diag: { id: 'cc_mix', name: 'CCライセンス4記号あべこべ症候群', tip: 'ND＝改変禁止！元の作品のまま加工せずに使う必要がある！' },
                exp: '<code>ND</code> は<strong>改変禁止</strong>！加工・トリミング・文字入れなどの改変は禁止です。'
            },
            {
                id: 'ip-rp3', tab: '答案3：違法DLと私的複製', student: '🐱 パクリ猫（言い訳中）の答案',
                intro: '私的複製の例外ルールを誤解しているニャ！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '自分が買ったCDを家庭内で楽しむためにスマホへ取り込むのは私的複製でOKニャ。', isWrong: false },
                    { text: '違法アップロードされた漫画でも1人で読むだけなら私的複製なのでダウンロードしてOKニャ！', isWrong: true },
                    { text: 'レポートで他人の文を使うときは主従関係と出典明記などの引用要件を守るニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 違法DL規制を正しく伝えよう！',
                tsukkomiOpts: ['違法アップロードと知りながらダウンロードするのは私的利用でも違法だよ！', '漫画は違法だが音楽や映画なら1人で楽しむダウンロードは合法だよ！', 'スクショで保存すればダウンロードにならないから合法だよ！'],
                tsukkomiAns: 0,
                diag: { id: 'ip_core', name: '私的複製なんでもOK勘違い症候群', tip: '違法アップロードと知りながらのダウンロード（音楽・映像・漫画・書籍など）は私的使用でも違法！' },
                exp: '<strong>違法アップロードと知りながらのダウンロード</strong>は私的複製の対象外であり違法です！'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '著作権', text: '著作権が手続き不要で創作と同時に発生する原則は？', o: ['無方式主義', '先願登録主義', '審査主義', '更新主義'], a: 0 },
                { tag: '保護期間', text: '著作権（財産権）の原則的な保護期間は著作者の？', o: ['死後70年', '死後50年', '出願後20年', '登録後10年'], a: 0 },
                { tag: '産業財産権', text: '商品やサービスのロゴ・ブランド名を守り更新可能な権利は？', o: ['商標権', '特許権', '意匠権', '実用新案権'], a: 0 },
                { tag: '産業財産権', text: '物品やアプリ画面のデザインを保護する権利（出願25年）は？', o: ['意匠権', '商標権', '特許権', '肖像権'], a: 0 },
                { tag: 'CC記号', text: 'CCライセンスで「非営利（商用利用禁止）」を表す記号は？', o: ['NC', 'BY', 'ND', 'SA'], a: 0 },
                { tag: 'CC記号', text: 'CCライセンスで「改変禁止（加工NG）」を表す記号は？', o: ['ND', 'NC', 'BY', 'SA'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 無方式主義', q: '出願・登録なしで創作した瞬間に発生する権利はどれ？', choices: ['① 特許権', '② 商標権', '③ 著作権', '④ 意匠権'], ans: 2, exp: '著作権だけが無方式主義！産業財産権4種は特許庁への出願が必要！' },
            { badge: 'LIVE Q2 // 保護期間', q: '更新を繰り返すことで「半永久的」に権利を維持できるのは？', choices: ['① 特許権', '② 実用新案権', '③ 意匠権', '④ 商標権'], ans: 3, exp: 'ブランドロゴを守る商標権は10年ごとの更新で半永久維持が可能！' },
            { badge: 'LIVE Q3 // 人格権', q: '他人に譲渡・相続することができない権利はどれ？', choices: ['① 著作者人格権', '② 複製権', '③ 公衆送信権', '④ 特許権'], ans: 0, exp: '著作者人格権（公表・氏名表示・同一性保持）は一身専属で譲渡不可！' },
            { badge: 'LIVE Q4 // CC記号', q: 'CCライセンス「BY-NC-SA」で禁止されている行為はどれ？', choices: ['① 作者名を表示する', '② 商用利用（営利）', '③ 作品を改変する', '④ 同条件で共有する'], ans: 1, exp: 'NC＝非営利！NDが無いので改変はOK（ただしSAで同条件継承が必要）！' },
            { badge: 'LIVE Q5 // 引用要件', q: 'レポートでの適法な「引用」に必須ではないものは？', choices: ['① 主従関係', '② 出典の明記', '③ 明確な区分', '④ 事前の書面許諾'], ans: 3, exp: '要件（必然性・主従・明確区分・出典・無改変）を満たせば許諾不要で引用可能！' }
        ]
    });

    window.appExamSuite = suite;
    window.addEventListener('DOMContentLoaded', () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
    });
})();
