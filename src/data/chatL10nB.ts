// Chat it out: French, Spanish, German, Portuguese, Italian, Dutch, Russian (see chatL10nA.ts for the format).
import type { Pack } from './chatL10nA';
const T = '…';
export const C: Record<string, Pack> = {
  fr: {
    1: [
      ['Karim', ['wesh 👋', 'je viens de poster la vidéo où je distribue des repas au foyer', 'déjà 2k vues 😅🔥', 'franchement c’était un peu la vraie raison pour laquelle j’y suis allé mdr'], [
        ['MashaAllah t’y es allé ! 🤍 la prochaine fois tu gardes ça entre toi et Allah ?', 1, ['…ouais. t’as raison', 'je me suis senti un peu vide après de toute façon 😕', 'la prochaine fois sans caméra. juste moi et Lui 🤲']],
        ['2k ?? poste encore, vise les 10k 😂', 0, ['haha ok 😂', T, 'attends. si je l’ai fait pour les vues… ça compte même ? 🤔']],
        ['on s’en fiche du pourquoi, à manger c’est à manger 🤷', 0, ['c’est vrai ça les aide', 'mais moi dans tout ça… 🤔']]]],
      ['Layla', ['pfff les exams 😩', 'je révise 6 h par jour juste pour que mes parents arrêtent de me comparer à ma cousine 🙄'], [
        ['et si tu révisais aussi pour Allah ? apprendre pour aider les gens 🌱', 1, ['hm. j’avais jamais vu ça comme ça', 'les mêmes heures… mais elles compteraient tellement plus ✨']],
        ['pareil 😂 bats juste ta cousine', 0, ['mdr', 'franchement ça épuise. j’ai l’impression que c’est pour rien 😮‍💨']]]],
      ['Omar', ['ma mère veut que je fasse la vaisselle 🙄', 'je lui ai dit ok si j’ai 5 balles 😏'], [
        ['fais-le pour Allah et pour ta mère 🤍 la récompense est bien plus grande que 5 balles', 1, ['…bon ok 😅', 'je la fais maintenant. gratuit 🧽✨']],
        ['bien joué 😂 demande 10', 0, ['haha 😂', T, 'attends… du coup j’aurai juste les 5 balles, c’est ça ? 🤔']]]],
      ['Sara', ['on m’a choisie pour lire le Coran au rassemblement de l’école 🎤', 'mais si les gens pensent que je frime 😬', 'peut-être que je devrais refuser'], [
        ['corrige ton intention et vas-y 🤍 si c’est pour Allah, ce que pensent les gens ne compte pas', 1, ['t’as raison', 'je le fais pour Lui et je lis, c’est tout 🤲']],
        ['ouais refuse, moins de stress', 0, ['hmm…', 'mais je rate le bien aussi 😕', 'ok je corrige mon intention et j’y vais']]]]],
    2: [
      ['Tata Houda', ['mon chéri 😅', 'tu pries tellement vite ces temps-ci', 'comme si quelqu’un t’attendait dehors 🏃'], [
        ['t’as raison tata 🤍 je vais ralentir et me rappeler qu’Allah me voit', 1, ['c’est ma réponse préférée 🥹', 'essaie ce soir et dis-moi ce que ça fait 🌙']],
        ['haha je suis occupé, tant que c’est fait 🙈', 0, ['fait, ce n’est pas pareil que présent, mon chéri 💛', 'essaie une fois, doucement, ce soir 🌙']]]],
      ['Karim', ['frère il est 2 h du mat', 'j’ai trouvé les réponses du contrôle de demain en ligne 👀', 'personne le saura jamais'], [
        ['Allah le saura 🤍 ferme ça, tu vas y arriver', 1, ['…ouais. je ferme l’onglet.', 'souhaite-moi bonne chance demain 🤞']],
        ['mdr envoie 😂', 0, ['😬', T, 'non en fait… ça m’a paru mal. même si personne voit']]]],
      ['Sara', ['jour de projet de groupe 😴', 'la prof est sortie et tout le monde est sur son tel', 'je me pose aussi ?'], [
        ['fais bien ta partie 🤍 comme si Allah te voyait, parce qu’Il te voit', 1, ['ok ok 😅', 'j’ouvre les diapos 💻']],
        ['tranquille, personne vérifie 😎', 0, ['c’est vrai…', T, 'mais moi je saurais. et Allah aussi 😕 je commence']]]],
      ['Omar', ['j’ai raté mon test de natation 😭', 'pourquoi tout ce qui est nul m’arrive À MOI'], [
        ['Allah l’a décrété, et il y a du bien dedans 🤍 entraîne-toi et réessaie', 1, ['…ouais', 'la semaine prochaine encore, in sha’ Allah 💪🏊']],
        ['c’est juste pas de chance frère', 0, ['hmm', 'la chance ? ou ce qu’Allah a décrété… 🤔', 'ok je réessaie']]]]],
    3: [
      ['Layla', ['coucouuu', 'ma semaine est DE OUF 😵', 'je pense sauter Asr et Maghrib cette semaine'], [
        ['organisons plutôt ta semaine autour des prières 🕌📅 je t’aide', 1, ['oh oui 🥹', 'envoie-moi ton astuce d’agenda']],
        ['ouais tu rattraperas', 0, ['hmm…', 'mais la prière fait partie des cinq piliers sur lesquels l’islam est bâti 😕', 'ok je vais les caser']]]],
      ['Karim', ['PREMIER SALAIRE 🤑🤑', 'premier achat : nouveau tel'], [
        ['MashaAllah !! 🎉 et oublie pas d’apprendre la zakat aussi 🤍', 1, ['ah ouais… je sais même pas comment marche la zakat', 'je l’ajoute à ma liste 📝']],
        ['prends le pro max 😎', 0, ['haha 😎', T, '…ok peut-être que je devrais d’abord apprendre la zakat 😅']]]],
      ['Omar', ['le Ramadan c’est dans 2 mois 😟', 'et si j’arrive pas à jeûner toute la journée'], [
        ['entraînons-nous ensemble avant 🤍 quelques jours à la fois', 1, ['marché conclu 🤝', 'tu me réveilles pour le shour 😅🌙']],
        ['c’est facile, t’inquiète', 0, ['facile pour toi 😅', 'on s’entraîne ensemble d’abord ?']]]],
      ['Layla', ['j’ai vu un post : « la shahada c’est juste des mots, être quelqu’un de bien c’est ce qui compte » 🤔', 'c’est vrai ?'], [
        ['la shahada est le premier des cinq sur lesquels l’islam est bâti 🤍 les mots et les vivre', 1, ['ah oui, c’est la base', 'les mots + les actes ensemble ✨']],
        ['jsp, ça a l’air bien', 0, ['hmm', T, 'mais le hadith commence par la shahada… je regarde encore 🤔']]]]],
  },
  es: {
    1: [
      ['Karim', ['ey 👋', 'acabo de subir el vídeo repartiendo comida en el albergue', 'ya 2k visitas 😅🔥', 'la verdad fue un poco la razón principal por la que fui jaja'], [
        ['MashaAllah que fuiste 🤍 ¿y la próxima la dejas solo entre tú y Allah?', 1, ['…sí. tienes razón', 'después me sentí medio vacío igual 😕', 'la próxima sin cámara. solo yo y Él 🤲']],
        ['¿2k?? sube más, a por los 10k 😂', 0, ['jaja vale 😂', T, 'espera. si lo hice por las visitas… ¿cuenta siquiera? 🤔']],
        ['da igual el porqué, comida es comida 🤷', 0, ['es verdad, les ayuda', 'pero ¿y yo qué… 🤔']]]],
      ['Layla', ['uf exámenes 😩', 'estudiando 6 h al día solo para que mis padres dejen de compararme con mi prima 🙄'], [
        ['¿y si estudias también por Allah? aprender para ayudar a la gente 🌱', 1, ['hm. nunca lo había visto así', 'las mismas horas… pero valdrían mucho más ✨']],
        ['igual 😂 gánale a tu prima y ya', 0, ['jaja', 'la verdad agota. siento que es para nada 😮‍💨']]]],
      ['Omar', ['mi madre quiere que friegue los platos 🙄', 'le dije que lo hago si me da 5 euros 😏'], [
        ['hazlo por Allah y por tu madre 🤍 esa recompensa vale mucho más que 5 euros', 1, ['…vale 😅', 'fregando ya. gratis 🧽✨']],
        ['buen trato 😂 pide 10', 0, ['jaja 😂', T, 'espera… entonces solo me llevo los 5 euros, ¿no? 🤔']]]],
      ['Sara', ['me eligieron para leer Corán en el acto del cole 🎤', 'pero ¿y si piensan que estoy presumiendo? 😬', 'igual digo que no'], [
        ['corrige tu intención y ve 🤍 si es por Allah, lo que piense la gente no importa', 1, ['tienes razón', 'lo haré por Él y leeré sin más 🤲']],
        ['sí di que no, menos estrés', 0, ['hmm…', 'pero entonces me pierdo el bien también 😕', 'vale, corrijo mi intención y lo hago']]]]],
    2: [
      ['Tía Huda', ['cariño 😅', 'últimamente rezas rapidísimo', 'como si alguien te esperara fuera 🏃'], [
        ['tienes razón tía 🤍 iré más despacio y recordaré que Allah me ve', 1, ['esa es mi respuesta favorita 🥹', 'pruébalo esta noche y me cuentas 🌙']],
        ['jaja estoy liado, mientras esté hecho 🙈', 0, ['hecho no es lo mismo que presente, cariño 💛', 'pruébalo una vez, despacio, esta noche 🌙']]]],
      ['Karim', ['bro son las 2 de la mañana', 'encontré las respuestas del examen de mañana en internet 👀', 'nadie se enteraría'], [
        ['Allah sí lo sabría 🤍 ciérralo, tú puedes', 1, ['…sí. cerrando la pestaña.', 'deséame suerte mañana 🤞']],
        ['jaja pásamelas 😂', 0, ['😬', T, 'no, en realidad… se sintió mal. aunque nadie lo vea']]]],
      ['Sara', ['día de trabajo en grupo 😴', 'la profe salió y todos están con el móvil', '¿me relajo yo también?'], [
        ['haz bien tu parte 🤍 como si Allah te viera, porque te ve', 1, ['vale vale 😅', 'abriendo las diapositivas 💻']],
        ['relájate, nadie revisa 😎', 0, ['es verdad…', T, 'pero yo lo sabría. y Allah también 😕 empiezo ya']]]],
      ['Omar', ['suspendí el examen de natación 😭', '¿por qué todo lo malo me pasa a MÍ?'], [
        ['Allah lo decretó, y hay bien en ello 🤍 practica y vuelve a intentarlo', 1, ['…sí', 'la semana que viene otra vez, in sha’ Allah 💪🏊']],
        ['es mala suerte bro', 0, ['hmm', '¿suerte? o lo que Allah decretó… 🤔', 'vale, lo intento otra vez']]]]],
    3: [
      ['Layla', ['holaaa', 'mi semana es una LOCURA 😵', 'estoy pensando en saltarme Asr y Maghrib esta semana'], [
        ['mejor organicemos tu semana alrededor de las oraciones 🕌📅 te ayudo', 1, ['ay sí 🥹', 'pásame tu truco de la agenda']],
        ['sí, ya las recuperarás', 0, ['hmm…', 'pero la oración es una de las cinco cosas sobre las que se construye el islam 😕', 'vale, las meto']]]],
      ['Karim', ['PRIMER SUELDO 🤑🤑', 'lo primero que compro: móvil nuevo'], [
        ['¡¡MashaAllah!! 🎉 y no olvides aprender sobre el zakat también 🤍', 1, ['ah sí… ni sé cómo funciona el zakat', 'lo apunto en mi lista 📝']],
        ['pilla el pro max 😎', 0, ['jaja 😎', T, '…vale, igual primero debería aprender sobre el zakat 😅']]]],
      ['Omar', ['el Ramadán es en 2 meses 😟', '¿y si no puedo ayunar todo el día?'], [
        ['practiquemos juntos antes de que llegue 🤍 unos días cada vez', 1, ['trato 🤝', 'tú me despiertas para el suhur 😅🌙']],
        ['es fácil, no te preocupes', 0, ['fácil para ti 😅', '¿practicamos juntos primero?']]]],
      ['Layla', ['vi un post: «la shahada son solo palabras, lo que importa es ser buena persona» 🤔', '¿es verdad?'], [
        ['la shahada es la primera de las cinco sobre las que se construye el islam 🤍 las palabras y vivirlas', 1, ['ah claro, es la base', 'palabras + actos juntos ✨']],
        ['ni idea, suena bien', 0, ['hmm', T, 'pero el hadiz empieza con la shahada… lo miro otra vez 🤔']]]]],
  },
  de: {
    1: [
      ['Karim', ['yo 👋', 'hab grad das Video gepostet, wie ich im Obdachlosenheim Essen verteile', 'schon 2k Aufrufe 😅🔥', 'ehrlich, das war irgendwie der Hauptgrund, warum ich hin bin lol'], [
        ['MashaAllah, dass du hin bist! 🤍 vielleicht das nächste Mal nur zwischen dir und Allah?', 1, ['…ja. du hast recht', 'hab mich danach eh irgendwie leer gefühlt 😕', 'nächstes Mal ohne Kamera. nur ich und Er 🤲']],
        ['2k?? poste mehr, auf 10k 😂', 0, ['haha safe 😂', T, 'warte. wenn ich’s für Aufrufe gemacht hab… zählt das überhaupt? 🤔']],
        ['egal warum, Essen ist Essen 🤷', 0, ['stimmt, es hilft ihnen', 'aber was ist mit mir… 🤔']]]],
      ['Layla', ['ugh Prüfungen 😩', 'lerne 6 Std. am Tag, nur damit meine Eltern mich nicht mehr mit meiner Cousine vergleichen 🙄'], [
        ['und wenn du auch für Allah lernst? damit du Menschen helfen kannst 🌱', 1, ['hm. so hab ich’s nie gesehen', 'dieselben Stunden… aber sie würden so viel mehr zählen ✨']],
        ['same 😂 schlag einfach deine Cousine', 0, ['lol', 'ehrlich, das schlaucht. fühlt sich an, als wär alles umsonst 😮‍💨']]]],
      ['Omar', ['Mama will, dass ich abspüle 🙄', 'hab gesagt, ich mach’s für 5 Euro 😏'], [
        ['mach’s für Allah und für deine Mama 🤍 der Lohn ist viel größer als 5 Euro', 1, ['…ok, na gut 😅', 'mach’s jetzt. umsonst 🧽✨']],
        ['schlauer Deal 😂 verlang 10', 0, ['haha 😂', T, 'warte… dann krieg ich ja nur die 5 Euro, oder? 🤔']]]],
      ['Sara', ['sie haben mich ausgewählt, bei der Schulversammlung Koran zu lesen 🎤', 'aber was, wenn die Leute denken, ich will angeben 😬', 'vielleicht sag ich nein'], [
        ['richte deine Absicht aus und mach’s 🤍 wenn es für Allah ist, ist egal, was Leute denken', 1, ['du hast recht', 'ich mach’s für Ihn und lese einfach 🤲']],
        ['ja sag nein, weniger Stress', 0, ['hmm…', 'aber dann verpass ich auch das Gute 😕', 'ok, ich richte meine Absicht aus und mach’s']]]]],
    2: [
      ['Tante Huda', ['Habibi 😅', 'du betest in letzter Zeit so schnell', 'als würde draußen jemand auf dich warten 🏃'], [
        ['du hast recht, Tante 🤍 ich mach langsamer und denk dran, dass Allah mich sieht', 1, ['das ist meine Lieblingsantwort 🥹', 'probier’s heute Abend und erzähl mir, wie es war 🌙']],
        ['haha bin beschäftigt, Hauptsache erledigt 🙈', 0, ['erledigt ist nicht dasselbe wie dabei sein, Habibi 💛', 'probier’s heute Abend einmal langsam 🌙']]]],
      ['Karim', ['bro es ist 2 Uhr nachts', 'hab die Antworten für den Test morgen online gefunden 👀', 'würde nie jemand merken'], [
        ['Allah würde es wissen 🤍 mach’s zu, du schaffst das', 1, ['…ja. mach den Tab zu.', 'wünsch mir Glück morgen 🤞']],
        ['lol schick rüber 😂', 0, ['😬', T, 'ne eigentlich… fühlte sich falsch an. auch wenn’s keiner sieht']]]],
      ['Sara', ['Gruppenprojekt-Tag 😴', 'die Lehrerin ist raus und alle hängen am Handy', 'soll ich auch chillen?'], [
        ['mach deinen Teil richtig 🤍 als würde Allah dich sehen, weil Er es tut', 1, ['ok ok 😅', 'mach die Folien auf 💻']],
        ['chill, keiner kontrolliert 😎', 0, ['stimmt…', T, 'aber ich wüsste es. und Allah auch 😕 ich fang an']]]],
      ['Omar', ['bin durch die Schwimmprüfung gefallen 😭', 'warum passiert alles Schlechte immer MIR'], [
        ['Allah hat es bestimmt, und es steckt Gutes darin 🤍 üb und versuch’s nochmal', 1, ['…ja', 'nächste Woche nochmal, in sha’ Allah 💪🏊']],
        ['einfach Pech, bro', 0, ['hmm', 'Pech? oder was Allah bestimmt hat… 🤔', 'ok, ich versuch’s nochmal']]]]],
    3: [
      ['Layla', ['hiii', 'meine Woche ist KRASS 😵', 'überlege, diese Woche Asr und Maghrib einfach auszulassen'], [
        ['lass uns deine Woche lieber um die Gebete planen 🕌📅 ich helf dir', 1, ['omg ja 🥹', 'schick mir deinen Planer-Trick']],
        ['ja, holst du schon irgendwie nach', 0, ['hmm…', 'aber das Gebet ist eins der fünf Dinge, auf denen der Islam steht 😕', 'ok, ich bau sie ein']]]],
      ['Karim', ['ERSTES GEHALT 🤑🤑', 'als Erstes kauf ich: neues Handy'], [
        ['MashaAllah!! 🎉 und vergiss nicht, auch über die Zakat zu lernen 🤍', 1, ['ach ja… ich weiß nicht mal, wie Zakat funktioniert', 'kommt auf meine Liste 📝']],
        ['hol das Pro Max 😎', 0, ['haha 😎', T, '…ok, vielleicht sollte ich zuerst über Zakat lernen 😅']]]],
      ['Omar', ['Ramadan ist in 2 Monaten 😟', 'was, wenn ich nicht den ganzen Tag fasten kann'], [
        ['lass uns vorher zusammen üben 🤍 ein paar Tage nach und nach', 1, ['Deal 🤝', 'du weckst mich zum Suhur 😅🌙']],
        ['ist easy, keine Sorge', 0, ['easy für dich 😅', 'können wir erst zusammen üben?']]]],
      ['Layla', ['hab einen Post gesehen: „die Schahada sind nur Worte, ein guter Mensch sein ist das, was zählt“ 🤔', 'stimmt das?'], [
        ['die Schahada ist die erste der fünf, auf denen der Islam gebaut ist 🤍 die Worte und danach leben', 1, ['ach stimmt, sie ist das Fundament', 'Worte + Taten zusammen ✨']],
        ['keine Ahnung, klingt gut', 0, ['hmm', T, 'aber der Hadith fängt mit der Schahada an… ich schau nochmal 🤔']]]]],
  },
  pt: {
    1: [
      ['Karim', ['olá 👋', 'acabei de publicar o vídeo a distribuir comida no abrigo', 'já tem 2 mil visualizações 😅🔥', 'sinceramente foi meio que a principal razão para ter ido haha'], [
        ['MashaAllah que foste! 🤍 talvez a próxima fique só entre ti e Allah?', 1, ['…sim. tens razão', 'até me senti meio vazio depois 😕', 'da próxima vez sem câmara. só eu e Ele 🤲']],
        ['2 mil?? publica mais, vai aos 10 mil 😂', 0, ['haha bora 😂', T, 'espera. se fiz pelas visualizações… conta sequer? 🤔']],
        ['que importa o porquê, comida é comida 🤷', 0, ['é verdade, ajuda-os', 'mas e eu… 🤔']]]],
      ['Layla', ['ai os exames 😩', 'a estudar 6 h por dia só para os meus pais pararem de me comparar com a minha prima 🙄'], [
        ['e se estudares também por Allah? aprender para ajudar as pessoas 🌱', 1, ['hm. nunca pensei assim', 'as mesmas horas… mas valiam muito mais ✨']],
        ['igual 😂 ganha à tua prima e pronto', 0, ['haha', 'sinceramente cansa. parece que é tudo para nada 😮‍💨']]]],
      ['Omar', ['a minha mãe quer que eu lave a loiça 🙄', 'disse que lavo se me der 5 euros 😏'], [
        ['faz por Allah e pela tua mãe 🤍 essa recompensa é muito maior que 5 euros', 1, ['…pronto, está bem 😅', 'a lavar agora. de graça 🧽✨']],
        ['bom negócio 😂 pede 10', 0, ['haha 😂', T, 'espera… então só fico com os 5 euros, certo? 🤔']]]],
      ['Sara', ['escolheram-me para ler o Corão na assembleia da escola 🎤', 'mas e se pensarem que me estou a exibir 😬', 'se calhar digo que não'], [
        ['corrige a tua intenção e vai 🤍 se é por Allah, o que as pessoas pensam não importa', 1, ['tens razão', 'vou fazer por Ele e simplesmente ler 🤲']],
        ['sim diz que não, menos stress', 0, ['hmm…', 'mas assim também perco o bem 😕', 'ok, corrijo a intenção e vou']]]]],
    2: [
      ['Tia Huda', ['querido 😅', 'ultimamente rezas tão depressa', 'parece que alguém está à tua espera lá fora 🏃'], [
        ['tens razão tia 🤍 vou abrandar e lembrar-me de que Allah me vê', 1, ['é a minha resposta preferida 🥹', 'experimenta esta noite e conta-me como foi 🌙']],
        ['haha estou ocupado, desde que esteja feito 🙈', 0, ['feito não é o mesmo que presente, querido 💛', 'experimenta uma vez, devagar, esta noite 🌙']]]],
      ['Karim', ['mano são 2 da manhã', 'encontrei as respostas do teste de amanhã online 👀', 'ninguém ia saber'], [
        ['Allah ia saber 🤍 fecha isso, tu consegues', 1, ['…sim. a fechar o separador.', 'deseja-me sorte amanhã 🤞']],
        ['haha manda-me 😂', 0, ['😬', T, 'não, afinal… pareceu errado. mesmo que ninguém veja']]]],
      ['Sara', ['dia de trabalho de grupo 😴', 'a professora saiu e está toda a gente no telemóvel', 'também relaxo?'], [
        ['faz bem a tua parte 🤍 como se Allah te visse, porque Ele vê', 1, ['ok ok 😅', 'a abrir os diapositivos 💻']],
        ['relaxa, ninguém está a ver 😎', 0, ['é verdade…', T, 'mas eu saberia. e Allah também 😕 vou começar']]]],
      ['Omar', ['chumbei no teste de natação 😭', 'porque é que tudo de mau me acontece A MIM'], [
        ['Allah decretou, e há bem nisso 🤍 treina e tenta outra vez', 1, ['…sim', 'na próxima semana outra vez, in sha’ Allah 💪🏊']],
        ['foi só azar, mano', 0, ['hmm', 'azar? ou o que Allah decretou… 🤔', 'ok, vou tentar outra vez']]]]],
    3: [
      ['Layla', ['oláaa', 'a minha semana está DOIDA 😵', 'estou a pensar saltar o Asr e o Maghrib esta semana'], [
        ['vamos antes organizar a tua semana à volta das orações 🕌📅 eu ajudo', 1, ['ai sim 🥹', 'manda-me o teu truque da agenda']],
        ['sim, depois compensas', 0, ['hmm…', 'mas a oração é uma das cinco coisas sobre as quais o islão foi construído 😕', 'ok, vou encaixá-las']]]],
      ['Karim', ['PRIMEIRO SALÁRIO 🤑🤑', 'primeira compra: telemóvel novo'], [
        ['MashaAllah!! 🎉 e não te esqueças de aprender sobre o zakat também 🤍', 1, ['pois… nem sei como funciona o zakat', 'vou pôr na lista 📝']],
        ['compra o pro max 😎', 0, ['haha 😎', T, '…ok, se calhar devia aprender sobre o zakat primeiro 😅']]]],
      ['Omar', ['o Ramadão é daqui a 2 meses 😟', 'e se eu não conseguir jejuar o dia todo'], [
        ['vamos treinar juntos antes 🤍 alguns dias de cada vez', 1, ['combinado 🤝', 'acordas-me para o suhur 😅🌙']],
        ['é fácil, não te preocupes', 0, ['fácil para ti 😅', 'treinamos juntos primeiro?']]]],
      ['Layla', ['vi um post: “a shahada são só palavras, o que importa é ser boa pessoa” 🤔', 'é verdade?'], [
        ['a shahada é a primeira das cinco sobre as quais o islão foi construído 🤍 as palavras e vivê-las', 1, ['ah claro, é a base', 'palavras + ações juntas ✨']],
        ['sei lá, parece bonito', 0, ['hmm', T, 'mas o hadith começa com a shahada… vou ver outra vez 🤔']]]]],
  },
  it: {
    1: [
      ['Karim', ['ehi 👋', 'ho appena postato il video di me che distribuisco cibo al dormitorio', 'già 2k visualizzazioni 😅🔥', 'onestamente era un po’ il motivo principale per cui sono andato ahah'], [
        ['MashaAllah che sei andato! 🤍 magari la prossima tienila solo tra te e Allah?', 1, ['…sì. hai ragione', 'dopo mi sono sentito un po’ vuoto comunque 😕', 'la prossima volta niente telecamera. solo io e Lui 🤲']],
        ['2k?? posta ancora, punta ai 10k 😂', 0, ['ahah ok 😂', T, 'aspetta. se l’ho fatto per le visualizzazioni… conta davvero? 🤔']],
        ['chi se ne frega del perché, il cibo è cibo 🤷', 0, ['vero, li aiuta', 'ma io? … 🤔']]]],
      ['Layla', ['uff esami 😩', 'studio 6 ore al giorno solo perché i miei smettano di paragonarmi a mia cugina 🙄'], [
        ['e se studiassi anche per Allah? imparare per aiutare le persone 🌱', 1, ['hm. non ci avevo mai pensato', 'le stesse ore… ma varrebbero molto di più ✨']],
        ['uguale 😂 batti tua cugina e basta', 0, ['ahah', 'onestamente mi sfinisce. sembra tutto inutile 😮‍💨']]]],
      ['Omar', ['mamma vuole che lavi i piatti 🙄', 'le ho detto che lo faccio per 5 euro 😏'], [
        ['fallo per Allah e per tua madre 🤍 la ricompensa è molto più grande di 5 euro', 1, ['…va bene 😅', 'li lavo ora. gratis 🧽✨']],
        ['affare 😂 chiedine 10', 0, ['ahah 😂', T, 'aspetta… allora prendo solo i 5 euro, giusto? 🤔']]]],
      ['Sara', ['mi hanno scelta per leggere il Corano all’assemblea della scuola 🎤', 'ma se pensano che mi sto mettendo in mostra 😬', 'forse dico di no'], [
        ['correggi l’intenzione e vai 🤍 se è per Allah, cosa pensa la gente non conta', 1, ['hai ragione', 'lo farò per Lui e leggerò e basta 🤲']],
        ['sì di’ di no, meno stress', 0, ['hmm…', 'ma così perdo anche il bene 😕', 'ok, correggo l’intenzione e lo faccio']]]]],
    2: [
      ['Zia Huda', ['tesoro 😅', 'ultimamente preghi velocissimo', 'come se qualcuno ti aspettasse fuori 🏃'], [
        ['hai ragione zia 🤍 rallenterò e ricorderò che Allah mi vede', 1, ['è la mia risposta preferita 🥹', 'prova stasera e dimmi com’è stato 🌙']],
        ['ahah sono impegnato, basta che sia fatta 🙈', 0, ['fatta non è come esserci, tesoro 💛', 'prova una volta, piano, stasera 🌙']]]],
      ['Karim', ['bro sono le 2 di notte', 'ho trovato online le risposte della verifica di domani 👀', 'nessuno lo saprebbe mai'], [
        ['Allah lo saprebbe 🤍 chiudi, ce la fai', 1, ['…sì. chiudo la scheda.', 'augurami buona fortuna domani 🤞']],
        ['ahah mandamele 😂', 0, ['😬', T, 'no in realtà… mi è sembrato sbagliato. anche se nessuno vede']]]],
      ['Sara', ['giorno del lavoro di gruppo 😴', 'la prof è uscita e tutti sono al telefono', 'mi rilasso anch’io?'], [
        ['fai bene la tua parte 🤍 come se Allah ti vedesse, perché ti vede', 1, ['ok ok 😅', 'apro le slide 💻']],
        ['rilassati, nessuno controlla 😎', 0, ['vero…', T, 'ma io lo saprei. e anche Allah 😕 comincio']]]],
      ['Omar', ['ho fallito il test di nuoto 😭', 'perché tutte le cose brutte capitano a ME'], [
        ['Allah l’ha decretato, e c’è del bene 🤍 allenati e riprova', 1, ['…sì', 'la prossima settimana di nuovo, in sha’ Allah 💪🏊']],
        ['è solo sfortuna bro', 0, ['hmm', 'sfortuna? o ciò che Allah ha decretato… 🤔', 'ok, riprovo']]]]],
    3: [
      ['Layla', ['ciaooo', 'la mia settimana è PAZZESCA 😵', 'penso di saltare Asr e Maghrib questa settimana'], [
        ['organizziamo piuttosto la settimana intorno alle preghiere 🕌📅 ti aiuto io', 1, ['oddio sì 🥹', 'mandami il tuo trucco per l’agenda']],
        ['sì, poi recuperi', 0, ['hmm…', 'ma la preghiera è una delle cinque cose su cui è costruito l’islam 😕', 'ok, le inserisco']]]],
      ['Karim', ['PRIMO STIPENDIO 🤑🤑', 'prima cosa che compro: telefono nuovo'], [
        ['MashaAllah!! 🎉 e non dimenticare di imparare anche la zakat 🤍', 1, ['ah già… non so nemmeno come funziona la zakat', 'la metto in lista 📝']],
        ['prendi il pro max 😎', 0, ['ahah 😎', T, '…ok forse prima dovrei imparare la zakat 😅']]]],
      ['Omar', ['il Ramadan è tra 2 mesi 😟', 'e se non riesco a digiunare tutto il giorno'], [
        ['alleniamoci insieme prima 🤍 pochi giorni alla volta', 1, ['affare fatto 🤝', 'tu mi svegli per il suhur 😅🌙']],
        ['è facile, tranquillo', 0, ['facile per te 😅', 'ci alleniamo insieme prima?']]]],
      ['Layla', ['ho visto un post: «la shahada sono solo parole, conta essere una brava persona» 🤔', 'è vero?'], [
        ['la shahada è la prima delle cinque su cui è costruito l’islam 🤍 le parole e viverle', 1, ['ah giusto, è la base', 'parole + azioni insieme ✨']],
        ['boh, suona bene', 0, ['hmm', T, 'ma l’hadith inizia con la shahada… ricontrollo 🤔']]]]],
  },
  nl: {
    1: [
      ['Karim', ['yo 👋', 'net de video gepost van mij die eten uitdeelt in de opvang', 'al 2k views 😅🔥', 'eerlijk gezegd was dat een beetje de hoofdreden dat ik ging lol'], [
        ['MashaAllah dat je ging! 🤍 misschien de volgende alleen tussen jou en Allah houden?', 1, ['…ja. je hebt gelijk', 'voelde me daarna sowieso een beetje leeg 😕', 'volgende keer geen camera. alleen ik en Hij 🤲']],
        ['2k?? post meer, ga voor 10k 😂', 0, ['haha deal 😂', T, 'wacht. als ik het voor views deed… telt het dan wel? 🤔']],
        ['maakt niet uit waarom, eten is eten 🤷', 0, ['klopt, het helpt ze', 'maar ik dan… 🤔']]]],
      ['Layla', ['ugh examens 😩', '6 uur per dag studeren zodat mijn ouders me niet meer met mijn nicht vergelijken 🙄'], [
        ['en als je ook voor Allah studeert? leren zodat je mensen kunt helpen 🌱', 1, ['hm. zo had ik het nooit gezien', 'dezelfde uren… maar ze tellen zoveel meer ✨']],
        ['same 😂 versla gewoon je nicht', 0, ['lol', 'eerlijk, het put me uit. voelt alsof het voor niks is 😮‍💨']]]],
      ['Omar', ['mama wil dat ik de afwas doe 🙄', 'zei dat ik het doe voor 5 euro 😏'], [
        ['doe het voor Allah en voor je moeder 🤍 die beloning is veel groter dan 5 euro', 1, ['…ok dan 😅', 'ben nu bezig. gratis 🧽✨']],
        ['slimme deal 😂 vraag 10', 0, ['haha 😂', T, 'wacht… dan krijg ik alleen die 5 euro, toch? 🤔']]]],
      ['Sara', ['ze kozen mij om Koran te lezen bij de schoolbijeenkomst 🎤', 'maar wat als mensen denken dat ik opschep 😬', 'misschien moet ik nee zeggen'], [
        ['zuiver je intentie en ga 🤍 als het voor Allah is, maakt het niet uit wat mensen denken', 1, ['je hebt gelijk', 'ik doe het voor Hem en lees gewoon 🤲']],
        ['ja zeg nee, minder stress', 0, ['hmm…', 'maar dan mis ik het goede ook 😕', 'ok, ik zuiver mijn intentie en doe het']]]]],
    2: [
      ['Tante Huda', ['habibi 😅', 'je bidt tegenwoordig zo snel', 'alsof iemand buiten op je wacht 🏃'], [
        ['u heeft gelijk tante 🤍 ik ga langzamer en denk eraan dat Allah me ziet', 1, ['dat is mijn favoriete antwoord 🥹', 'probeer het vanavond en vertel me hoe het voelde 🌙']],
        ['haha ik heb het druk, als het maar gedaan is 🙈', 0, ['gedaan is niet hetzelfde als aanwezig, habibi 💛', 'probeer het vanavond één keer rustig 🌙']]]],
      ['Karim', ['bro het is 2 uur ’s nachts', 'heb de antwoorden van de toets van morgen online gevonden 👀', 'niemand zou het ooit weten'], [
        ['Allah zou het weten 🤍 sluit het, je kunt dit', 1, ['…ja. tab gaat dicht.', 'wens me succes morgen 🤞']],
        ['lol stuur door 😂', 0, ['😬', T, 'nee eigenlijk… voelde fout. ook al ziet niemand het']]]],
      ['Sara', ['groepsprojectdag 😴', 'de leraar ging de klas uit en iedereen zit op z’n telefoon', 'moet ik ook chillen?'], [
        ['doe jouw deel goed 🤍 alsof Allah je ziet, want dat doet Hij', 1, ['ok ok 😅', 'ik open de slides 💻']],
        ['chill, niemand controleert 😎', 0, ['klopt…', T, 'maar ik zou het weten. en Allah ook 😕 ik begin']]]],
      ['Omar', ['ik ben gezakt voor mijn zwemexamen 😭', 'waarom overkomt alles wat slecht is MIJ'], [
        ['Allah heeft het beschikt, en er zit goed in 🤍 oefen en probeer het opnieuw', 1, ['…ja', 'volgende week weer, in sha’ Allah 💪🏊']],
        ['gewoon pech bro', 0, ['hmm', 'pech? of wat Allah beschikt heeft… 🤔', 'ok, ik probeer het opnieuw']]]]],
    3: [
      ['Layla', ['hoiii', 'mijn week is GESTOORD druk 😵', 'denk erover om deze week Asr en Maghrib over te slaan'], [
        ['laten we je week liever rond de gebeden plannen 🕌📅 ik help je', 1, ['omg ja 🥹', 'stuur me je planner-truc']],
        ['ja, haal je later wel in', 0, ['hmm…', 'maar het gebed is een van de vijf dingen waarop de islam gebouwd is 😕', 'ok, ik pas ze in']]]],
      ['Karim', ['EERSTE SALARIS 🤑🤑', 'eerste aankoop: nieuwe telefoon'], [
        ['MashaAllah!! 🎉 en vergeet niet ook over zakat te leren 🤍', 1, ['o ja… ik weet niet eens hoe zakat werkt', 'zet het op mijn lijstje 📝']],
        ['neem de pro max 😎', 0, ['haha 😎', T, '…ok misschien moet ik eerst over zakat leren 😅']]]],
      ['Omar', ['Ramadan is over 2 maanden 😟', 'wat als ik niet de hele dag kan vasten'], [
        ['laten we samen oefenen voor het zover is 🤍 steeds een paar dagen', 1, ['deal 🤝', 'jij maakt me wakker voor suhoor 😅🌙']],
        ['is makkelijk, geen zorgen', 0, ['makkelijk voor jou 😅', 'kunnen we eerst samen oefenen?']]]],
      ['Layla', ['zag een post: “de shahada zijn maar woorden, een goed mens zijn is wat telt” 🤔', 'klopt dat?'], [
        ['de shahada is de eerste van de vijf waarop de islam gebouwd is 🤍 de woorden en ernaar leven', 1, ['o ja, het is het fundament', 'woorden + daden samen ✨']],
        ['geen idee, klinkt mooi', 0, ['hmm', T, 'maar de hadith begint met de shahada… ik kijk nog eens 🤔']]]]],
  },
  ru: {
    1: [
      ['Карим', ['привет 👋', 'только что выложил видео, где раздаю еду в приюте', 'уже 2к просмотров 😅🔥', 'честно, я в основном ради этого и пошёл лол'], [
        ['МашаАллах, что пошёл! 🤍 может, следующее оставишь только между тобой и Аллахом?', 1, ['…да. ты прав', 'мне потом всё равно было как-то пусто 😕', 'в следующий раз без камеры. только я и Он 🤲']],
        ['2к?? выкладывай ещё, давай до 10к 😂', 0, ['ха, ок 😂', T, 'стоп. если я сделал это ради просмотров… это вообще засчитается? 🤔']],
        ['какая разница зачем, еда есть еда 🤷', 0, ['правда, им это помогает', 'но а я как же… 🤔']]]],
      ['Лейла', ['эх, экзамены 😩', 'учу по 6 часов в день, чтобы родители перестали сравнивать меня с кузиной 🙄'], [
        ['а если учиться и ради Аллаха? чтобы потом помогать людям 🌱', 1, ['хм. никогда так не думала', 'те же часы… но они будут значить намного больше ✨']],
        ['у меня так же 😂 просто обгони кузину', 0, ['ахах', 'честно, выматывает. будто всё зря 😮‍💨']]]],
      ['Умар', ['мама просит помыть посуду 🙄', 'сказал, помою, если даст 500 рублей 😏'], [
        ['сделай ради Аллаха и ради мамы 🤍 награда за это намного больше 500 рублей', 1, ['…ладно 😅', 'мою прямо сейчас. бесплатно 🧽✨']],
        ['умно 😂 проси тысячу', 0, ['ахах 😂', T, 'стоп… тогда мне достанутся только деньги, да? 🤔']]]],
      ['Сара', ['меня выбрали читать Коран на школьном собрании 🎤', 'а вдруг подумают, что я хвастаюсь 😬', 'может, отказаться'], [
        ['исправь намерение и иди 🤍 если это ради Аллаха, неважно, что подумают люди', 1, ['ты права', 'сделаю ради Него и просто прочитаю 🤲']],
        ['да, откажись, меньше стресса', 0, ['хмм…', 'но тогда я упущу и благое 😕', 'ок, исправлю намерение и пойду']]]]],
    2: [
      ['Тётя Худа', ['дорогой 😅', 'ты в последнее время так быстро молишься', 'будто тебя кто-то ждёт на улице 🏃'], [
        ['вы правы, тётя 🤍 буду медленнее и помнить, что Аллах видит меня', 1, ['это мой любимый ответ 🥹', 'попробуй сегодня вечером и расскажи, как было 🌙']],
        ['ха, я занят, главное, что сделал 🙈', 0, ['сделать и присутствовать — не одно и то же, дорогой 💛', 'попробуй один раз, медленно, сегодня вечером 🌙']]]],
      ['Карим', ['бро, 2 часа ночи', 'нашёл в интернете ответы на завтрашнюю контрольную 👀', 'никто никогда не узнает'], [
        ['но Аллах узнает 🤍 закрой, ты справишься', 1, ['…да. закрываю вкладку.', 'пожелай мне удачи завтра 🤞']],
        ['лол скинь мне 😂', 0, ['😬', T, 'не, вообще-то… как-то неправильно. даже если никто не видит']]]],
      ['Сара', ['день группового проекта 😴', 'учительница вышла, и все сидят в телефонах', 'мне тоже расслабиться?'], [
        ['сделай свою часть как следует 🤍 будто Аллах видит тебя, ведь Он видит', 1, ['ок ок 😅', 'открываю слайды 💻']],
        ['расслабься, никто не проверяет 😎', 0, ['правда…', T, 'но я-то буду знать. и Аллах тоже 😕 начинаю']]]],
      ['Умар', ['я завалил экзамен по плаванию 😭', 'почему всё плохое случается именно СО МНОЙ'], [
        ['так предопределил Аллах, и в этом есть благо 🤍 потренируйся и попробуй снова', 1, ['…да', 'на следующей неделе снова, ин ша Аллах 💪🏊']],
        ['просто не повезло, бро', 0, ['хмм', 'везение? или то, что предопределил Аллах… 🤔', 'ок, попробую снова']]]]],
    3: [
      ['Лейла', ['приветик', 'у меня СУМАСШЕДШАЯ неделя 😵', 'думаю на этой неделе пропустить аср и магриб'], [
        ['давай лучше спланируем неделю вокруг намазов 🕌📅 я помогу', 1, ['ой да 🥹', 'скинь свой трюк с планером']],
        ['ага, потом восполнишь', 0, ['хмм…', 'но намаз — одно из пяти, на чём построен ислам 😕', 'ок, впишу их']]]],
      ['Карим', ['ПЕРВАЯ ЗАРПЛАТА 🤑🤑', 'первое, что куплю: новый телефон'], [
        ['МашаАллах!! 🎉 и не забудь узнать про закят 🤍', 1, ['о, точно… я даже не знаю, как работает закят', 'добавил в список 📝']],
        ['бери про макс 😎', 0, ['ха 😎', T, '…ок, может, сначала узнать про закят 😅']]]],
      ['Умар', ['до Рамадана 2 месяца 😟', 'а если я не смогу поститься весь день'], [
        ['давай потренируемся вместе заранее 🤍 по нескольку дней', 1, ['договорились 🤝', 'будишь меня на сухур 😅🌙']],
        ['это легко, не переживай', 0, ['тебе легко 😅', 'может, сначала потренируемся вместе?']]]],
      ['Лейла', ['увидела пост: «шахада — это просто слова, главное быть хорошим человеком» 🤔', 'это правда?'], [
        ['шахада — первое из пяти, на чём построен ислам 🤍 и слова, и жизнь по ним', 1, ['а, точно, это основа', 'слова + дела вместе ✨']],
        ['не знаю, звучит красиво', 0, ['хмм', T, 'но хадис начинается с шахады… посмотрю ещё раз 🤔']]]]],
  },
};
