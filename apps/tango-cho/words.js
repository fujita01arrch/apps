// 最初から入っている単語。1行 = 英語|品詞|意味|例文|例文の訳（AIが作成）
// 同じ単語帖・同じ品詞の中に、意味の近い語を入れない（4択の正解が2つになるため）
window.BUILTIN_DECKS = [
{ id: "daily", name: "日常でよく使う語", note: "まずはここから", lang: "en-US", raw: `
borrow|動詞|借りる|Can I borrow your pen?|ペンを借りてもいいですか。
decide|動詞|決める|We decided to stay home.|私たちは家にいることに決めた。
forget|動詞|忘れる|Don't forget your umbrella.|傘を忘れないでね。
improve|動詞|良くする、上達する|I want to improve my English.|英語を上達させたい。
prepare|動詞|準備する|She is preparing dinner.|彼女は夕食の準備をしている。
explain|動詞|説明する|Please explain the rules.|ルールを説明してください。
invite|動詞|招待する|They invited us to the party.|彼らは私たちをパーティーに招待してくれた。
arrive|動詞|到着する|The train arrived on time.|電車は時間どおりに到着した。
choose|動詞|選ぶ|Choose your favorite color.|好きな色を選んでください。
share|動詞|分け合う、共有する|Let's share this pizza.|このピザを分けよう。
worry|動詞|心配する|Don't worry about the test.|テストのことは心配しないで。
repair|動詞|修理する|He repaired my bike.|彼は私の自転車を修理してくれた。
throw|動詞|投げる|Throw the ball to me.|ボールを私に投げて。
hide|動詞|隠す、隠れる|The cat hid under the bed.|その猫はベッドの下に隠れた。
apologize|動詞|謝る|I apologized for being late.|遅れたことを謝った。
neighbor|名詞|隣人、近所の人|My neighbor has two dogs.|近所の人は犬を2匹飼っている。
weather|名詞|天気|The weather is nice today.|今日は天気がいい。
advice|名詞|助言|Thank you for your advice.|助言をありがとう。
habit|名詞|習慣、癖|Reading is a good habit.|読書は良い習慣だ。
environment|名詞|環境|We must protect the environment.|私たちは環境を守らなければならない。
experience|名詞|経験|It was a great experience.|それはすばらしい経験だった。
medicine|名詞|薬|Take this medicine after meals.|この薬を食後に飲んでください。
receipt|名詞|領収書、レシート|May I have a receipt?|領収書をいただけますか。
temperature|名詞|温度、気温|The temperature dropped at night.|夜に気温が下がった。
accident|名詞|事故|There was an accident on the road.|道路で事故があった。
knowledge|名詞|知識|He has a deep knowledge of wine.|彼はワインについて深い知識がある。
luggage|名詞|手荷物|Where can I leave my luggage?|荷物はどこに預けられますか。
danger|名詞|危険|The animal is in danger.|その動物は危険にさらされている。
reason|名詞|理由|Tell me the reason.|理由を教えて。
future|名詞|未来、将来|What do you want to do in the future?|将来は何をしたいですか。
comfortable|形容詞|快適な|This sofa is very comfortable.|このソファはとても快適だ。
convenient|形容詞|便利な|The station is in a convenient place.|その駅は便利な場所にある。
expensive|形容詞|値段が高い|This watch is too expensive.|この時計は値段が高すぎる。
famous|形容詞|有名な|Hamamatsu is famous for eel.|浜松はうなぎで有名だ。
quiet|形容詞|静かな|It is quiet in the library.|図書館の中は静かだ。
necessary|形容詞|必要な|Sleep is necessary for health.|睡眠は健康に必要だ。
polite|形容詞|礼儀正しい|He is always polite to everyone.|彼はいつもだれにでも礼儀正しい。
empty|形容詞|空の|The box was empty.|その箱は空だった。
thirsty|形容詞|のどが渇いた|I'm thirsty. Let's get some water.|のどが渇いた。水を買おう。
similar|形容詞|似ている|Our bags are very similar.|私たちのかばんはとても似ている。
nervous|形容詞|緊張している|I was nervous before the speech.|スピーチの前は緊張していた。
honest|形容詞|正直な|Please give me your honest opinion.|正直な意見を聞かせてください。
usually|副詞|たいてい|I usually get up at six.|私はたいてい6時に起きる。
suddenly|副詞|突然|It suddenly started to rain.|突然雨が降り出した。
almost|副詞|ほとんど、もう少しで|It's almost time to go.|もうすぐ出かける時間だ。
carefully|副詞|注意深く|Drive carefully at night.|夜は注意深く運転して。
together|副詞|一緒に|Let's have lunch together.|一緒にお昼を食べよう。
outside|副詞|外で、外へ|The children are playing outside.|子どもたちは外で遊んでいる。
recently|副詞|最近|I recently started running.|最近ランニングを始めた。
instead|副詞|その代わりに|There was no tea, so I drank coffee instead.|お茶がなかったので、代わりにコーヒーを飲んだ。
` },
{ id: "business", name: "ビジネスの基本語", note: "会議・メール・取引", lang: "en-US", raw: `
confirm|動詞|確認する|Please confirm the date.|日付をご確認ください。
submit|動詞|提出する|Submit the report by Friday.|金曜までに報告書を提出してください。
postpone|動詞|延期する|The meeting was postponed.|会議は延期された。
negotiate|動詞|交渉する|We negotiated the price.|私たちは価格を交渉した。
approve|動詞|承認する|The manager approved the plan.|部長はその計画を承認した。
hire|動詞|雇う|We need to hire two people.|2人雇う必要がある。
attend|動詞|出席する|Will you attend the seminar?|セミナーに出席しますか。
propose|動詞|提案する|She proposed a new idea.|彼女は新しい案を提案した。
deliver|動詞|配達する、届ける|We deliver within three days.|3日以内にお届けします。
reduce|動詞|減らす|We must reduce costs.|費用を減らさなければならない。
achieve|動詞|達成する|The team achieved its goal.|チームは目標を達成した。
attach|動詞|添付する|I have attached the file.|ファイルを添付しました。
refund|動詞|返金する|The store refunded my money.|店は代金を返金してくれた。
invest|動詞|投資する|They invested in new equipment.|彼らは新しい設備に投資した。
resign|動詞|辞任する|The president resigned last month.|社長は先月辞任した。
contract|名詞|契約、契約書|Please sign the contract.|契約書に署名してください。
deadline|名詞|締め切り|The deadline is next Monday.|締め切りは次の月曜だ。
invoice|名詞|請求書|We will send you an invoice.|請求書をお送りします。
budget|名詞|予算|The project is over budget.|その計画は予算を超えている。
profit|名詞|利益|Our profit increased this year.|今年は利益が増えた。
customer|名詞|顧客、お客様|The customer is waiting.|お客様がお待ちです。
employee|名詞|従業員|The company has 200 employees.|その会社には従業員が200人いる。
headquarters|名詞|本社|Our headquarters is in Tokyo.|本社は東京にある。
estimate|名詞|見積もり|Could you give us an estimate?|見積もりをいただけますか。
agenda|名詞|議題、議事日程|What is on the agenda today?|今日の議題は何ですか。
competitor|名詞|競合他社|Our competitor lowered its prices.|競合他社が値下げした。
warehouse|名詞|倉庫|The goods are in the warehouse.|商品は倉庫にある。
promotion|名詞|昇進、販売促進|Congratulations on your promotion!|昇進おめでとうございます。
signature|名詞|署名|We need your signature here.|ここに署名が必要です。
department|名詞|部署|Which department are you in?|どの部署にいらっしゃいますか。
colleague|名詞|同僚|I had lunch with a colleague.|同僚と昼食をとった。
shipment|名詞|出荷、発送品|The shipment will arrive tomorrow.|発送品は明日届く予定だ。
available|形容詞|利用できる、手が空いている|Are you available on Tuesday?|火曜はご都合がつきますか。
annual|形容詞|年に一度の、年間の|The annual meeting is in June.|年に一度の総会は6月だ。
urgent|形容詞|緊急の|This is an urgent request.|これは緊急の依頼です。
reliable|形容詞|信頼できる|He is a reliable partner.|彼は信頼できる取引相手だ。
responsible|形容詞|責任がある|She is responsible for sales.|彼女は営業の責任者だ。
temporary|形容詞|一時的な|This is a temporary solution.|これは一時的な解決策だ。
additional|形容詞|追加の|There is no additional charge.|追加料金はありません。
confidential|形容詞|機密の|This document is confidential.|この文書は機密です。
efficient|形容詞|効率的な|We need a more efficient system.|もっと効率的な仕組みが必要だ。
experienced|形容詞|経験豊富な|We are looking for experienced staff.|経験豊富なスタッフを探している。
previous|形容詞|前の、以前の|I met him at my previous job.|彼とは前の職場で会った。
successful|形容詞|成功した|The event was successful.|その催しは成功した。
immediately|副詞|すぐに|Please call me back immediately.|すぐに折り返しお電話ください。
currently|副詞|現在|We are currently out of stock.|現在、在庫を切らしております。
approximately|副詞|およそ|It takes approximately two hours.|およそ2時間かかる。
gradually|副詞|徐々に|Sales are gradually improving.|売上は徐々に良くなっている。
directly|副詞|直接|Please contact me directly.|私に直接ご連絡ください。
unfortunately|副詞|残念ながら|Unfortunately, the item is sold out.|残念ながら、その商品は売り切れです。
` },
{ id: "middle", name: "中級の重要語", note: "ニュースや読解に", lang: "en-US", raw: `
abandon|動詞|見捨てる、断念する|They abandoned the old ship.|彼らは古い船を捨てた。
acquire|動詞|獲得する、習得する|She acquired a new skill.|彼女は新しい技能を習得した。
adapt|動詞|適応する|Children adapt quickly to change.|子どもは変化にすぐ適応する。
anticipate|動詞|予想する|We anticipate heavy traffic.|私たちは渋滞を予想している。
assume|動詞|思い込む、仮定する|I assumed you were busy.|あなたは忙しいものと思い込んでいた。
collapse|動詞|崩壊する|The old bridge collapsed.|古い橋が崩壊した。
conceal|動詞|隠す|He tried to conceal the truth.|彼は真実を隠そうとした。
contribute|動詞|貢献する|Everyone contributed to the success.|全員がその成功に貢献した。
demonstrate|動詞|実演する、証明する|He demonstrated how to use it.|彼はその使い方を実演した。
eliminate|動詞|取り除く|We should eliminate waste.|無駄を取り除くべきだ。
emphasize|動詞|強調する|The teacher emphasized the point.|先生はその点を強調した。
encounter|動詞|遭遇する|We encountered a problem.|私たちは問題に遭遇した。
imitate|動詞|まねる|Babies imitate their parents.|赤ちゃんは親をまねる。
persuade|動詞|説得する|I persuaded him to come.|彼に来るよう説得した。
prohibit|動詞|禁止する|Smoking is prohibited here.|ここでは喫煙は禁止されている。
advantage|名詞|利点、有利な点|Speed is our biggest advantage.|速さが私たちの最大の利点だ。
ancestor|名詞|先祖|My ancestors were farmers.|私の先祖は農家だった。
circumstance|名詞|状況、事情|It depends on the circumstances.|それは状況による。
consequence|名詞|結果|Think about the consequences.|結果を考えなさい。
controversy|名詞|論争|The law caused a controversy.|その法律は論争を引き起こした。
crisis|名詞|危機|The country faced a crisis.|その国は危機に直面した。
drought|名詞|干ばつ|The drought damaged the crops.|干ばつで作物が被害を受けた。
evidence|名詞|証拠|There is no evidence of that.|その証拠はない。
insight|名詞|洞察、見識|The book offers useful insights.|その本は役に立つ見識を与えてくれる。
obstacle|名詞|障害、妨げ|Fear is the biggest obstacle.|恐れが最大の障害だ。
phenomenon|名詞|現象|A rainbow is a natural phenomenon.|虹は自然現象だ。
prejudice|名詞|偏見|We must fight against prejudice.|私たちは偏見と闘わなければならない。
reputation|名詞|評判|The restaurant has a good reputation.|そのレストランは評判が良い。
revenue|名詞|歳入、収入|Tax revenue fell last year.|昨年は税収が減った。
theory|名詞|理論|The theory was proved correct.|その理論は正しいと証明された。
abundant|形容詞|豊富な|The lake has abundant fish.|その湖には魚が豊富だ。
accurate|形容詞|正確な|The data is accurate.|そのデータは正確だ。
ambiguous|形容詞|あいまいな|His answer was ambiguous.|彼の答えはあいまいだった。
crucial|形容詞|極めて重要な|Water is crucial for life.|水は生命にとって極めて重要だ。
fragile|形容詞|壊れやすい|Be careful. The glass is fragile.|気をつけて。そのグラスは壊れやすい。
inevitable|形容詞|避けられない|Change is inevitable.|変化は避けられない。
reluctant|形容詞|気が進まない|She was reluctant to speak.|彼女は話すのに気が進まなかった。
severe|形容詞|厳しい、深刻な|We had a severe winter.|厳しい冬だった。
subtle|形容詞|微妙な、かすかな|There is a subtle difference.|微妙な違いがある。
sufficient|形容詞|十分な|We have sufficient time.|時間は十分にある。
superficial|形容詞|表面的な|It was only a superficial change.|それは表面的な変化にすぎなかった。
vulnerable|形容詞|傷つきやすい、弱い|Young birds are vulnerable to cold.|ひな鳥は寒さに弱い。
barely|副詞|かろうじて|I barely caught the train.|かろうじて電車に間に合った。
consequently|副詞|その結果|It rained hard. Consequently, the game was canceled.|雨が激しく降った。その結果、試合は中止になった。
deliberately|副詞|わざと|He deliberately ignored me.|彼はわざと私を無視した。
eventually|副詞|最終的に、やがて|They eventually found the key.|彼らは最終的に鍵を見つけた。
frequently|副詞|頻繁に|Buses run frequently here.|ここではバスが頻繁に走っている。
nevertheless|副詞|それにもかかわらず|It was cold. Nevertheless, we went out.|寒かった。それにもかかわらず、私たちは出かけた。
rapidly|副詞|急速に|The city is growing rapidly.|その都市は急速に成長している。
thoroughly|副詞|徹底的に|Wash your hands thoroughly.|手を徹底的に洗いなさい。
` },
{ id: "house", name: "住宅・建築の語", note: "家づくりの英語", lang: "en-US", raw: `
foundation|名詞|基礎|The house has a concrete foundation.|その家はコンクリートの基礎だ。
pillar|名詞|柱|A thick pillar supports the roof.|太い柱が屋根を支えている。
beam|名詞|梁|The beams are made of cedar.|梁は杉でできている。
ceiling|名詞|天井|The living room has a high ceiling.|リビングは天井が高い。
insulation|名詞|断熱材、断熱|Good insulation keeps the house warm.|良い断熱は家を暖かく保つ。
ventilation|名詞|換気|The bathroom needs better ventilation.|浴室はもっと換気が必要だ。
staircase|名詞|階段|The staircase is near the entrance.|階段は玄関の近くにある。
floor plan|名詞|間取り図|Let's look at the floor plan.|間取り図を見てみましょう。
architect|名詞|建築家|The architect designed our home.|その建築家が私たちの家を設計した。
carpenter|名詞|大工|The carpenter is fixing the door.|大工がドアを直している。
mortgage|名詞|住宅ローン|They took out a mortgage for 35 years.|彼らは35年の住宅ローンを組んだ。
down payment|名詞|頭金|How much is the down payment?|頭金はいくらですか。
interest rate|名詞|金利|The interest rate went up.|金利が上がった。
property tax|名詞|固定資産税|We pay property tax every year.|私たちは毎年固定資産税を払っている。
real estate|名詞|不動産|She works in real estate.|彼女は不動産の仕事をしている。
storage|名詞|収納|This kitchen has a lot of storage.|このキッチンは収納が多い。
courtyard|名詞|中庭|Every room faces the courtyard.|どの部屋も中庭に面している。
eaves|名詞|軒、ひさし|Deep eaves block the summer sun.|深い軒が夏の日差しを遮る。
hallway|名詞|廊下|The hallway is wide and bright.|廊下は広くて明るい。
faucet|名詞|蛇口|The faucet is leaking.|蛇口から水が漏れている。
earthquake|名詞|地震|The house can survive a large earthquake.|その家は大きな地震に耐えられる。
blueprint|名詞|設計図、青写真|The blueprint shows every wall.|設計図にはすべての壁が載っている。
appliance|名詞|家電製品|The kitchen appliances are new.|キッチンの家電は新しい。
drainage|名詞|排水|The land has poor drainage.|その土地は排水が悪い。
construct|動詞|建設する|They constructed a wooden house.|彼らは木造の家を建てた。
renovate|動詞|改修する|We renovated the old kitchen.|私たちは古いキッチンを改修した。
demolish|動詞|取り壊す|The old building was demolished.|古い建物は取り壊された。
measure|動詞|測る|Measure the width of the window.|窓の幅を測ってください。
install|動詞|取り付ける|We installed solar panels.|私たちは太陽光パネルを取り付けた。
inspect|動詞|検査する|They inspected the roof for damage.|彼らは屋根に傷みがないか検査した。
support|動詞|支える|These walls support the second floor.|これらの壁が2階を支えている。
leak|動詞|漏れる|Water is leaking from the pipe.|管から水が漏れている。
rent|動詞|賃借りする、賃貸しする|They rent an apartment in the city.|彼らは市内にアパートを借りている。
decorate|動詞|飾る|She decorated the room with flowers.|彼女は部屋を花で飾った。
surround|動詞|囲む|Trees surround the house.|木々がその家を囲んでいる。
own|動詞|所有する|They own the land.|彼らはその土地を所有している。
durable|形容詞|耐久性のある|Tile is a durable material.|タイルは耐久性のある素材だ。
spacious|形容詞|広々とした|The living room is spacious.|リビングは広々としている。
wooden|形容詞|木製の、木造の|I like the wooden floor.|その木の床が好きだ。
fireproof|形容詞|耐火の|The door is fireproof.|そのドアは耐火だ。
soundproof|形容詞|防音の|He built a soundproof studio.|彼は防音のスタジオを造った。
adjacent|形容詞|隣接した|The garage is adjacent to the kitchen.|車庫はキッチンに隣接している。
residential|形容詞|住宅の、居住用の|This is a quiet residential area.|ここは静かな住宅地だ。
vertical|形容詞|垂直の|The wall has vertical lines.|その壁には縦の線が入っている。
horizontal|形容詞|水平の|Draw a horizontal line.|水平な線を引いてください。
sturdy|形容詞|頑丈な、がっしりした|We need a sturdy table.|頑丈なテーブルが必要だ。
sunny|形容詞|日当たりの良い|The kitchen is sunny in the morning.|そのキッチンは朝、日当たりが良い。
narrow|形容詞|幅が狭い|The road in front is narrow.|前の道路は幅が狭い。
damp|形容詞|湿った|The basement is cold and damp.|地下室は寒くて湿っている。
affordable|形容詞|手ごろな価格の|We are looking for an affordable house.|手ごろな価格の家を探している。
` }
];
// 意味が近く、同じ問題の選択肢に並べない組
window.NEAR = [["durable","sturdy"],["blueprint","floor plan"],["contract","signature"],["invoice","estimate"],["eliminate","abandon"],["anticipate","assume"],["severe","crucial"],["repair","improve"],["propose","negotiate"],["courtyard","hallway"],["earthquake","foundation"],["consequently","eventually"],["accident","danger"],["knowledge","experience"],["pillar","beam"],["obstacle","crisis"],["renovate","construct"],["fragile","vulnerable"]];
