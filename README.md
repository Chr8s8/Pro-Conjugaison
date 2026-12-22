# Pro-Conjugaison

Application web de conjugaison pour les collégiens. Le premier quiz entraîne au conditionnel présent et à l'imparfait dans les hypothèses avec « si ».

## Fonctionnalités

- 300 phrases réparties en cinq thèmes ;
- 160 réponses au conditionnel présent et 140 réponses à l'imparfait après « si » ;
- 10 questions tirées aléatoirement sans répétition à chaque partie ;
- 4 propositions mélangées avec des pièges au futur, à l'imparfait ou au conditionnel selon la question ;
- consigne et correction adaptées au temps demandé ;
- score final et récapitulatif des réponses ;
- interface responsive et accessible au clavier.

## Stack actuelle

La première version utilise uniquement du HTML sémantique, du CSS et des modules ES natifs. Aucune dépendance n'est nécessaire. Les écrans sont séparés dans `index.html` et la logique métier est isolée pour faciliter une future migration vers React.

## Lancer le projet

Prérequis : Node.js 18 ou plus récent.

```bash
npm start
```

Ouvrir ensuite [http://127.0.0.1:3000](http://127.0.0.1:3000). Le serveur de prévisualisation écoute uniquement sur la machine locale.

## Tests

```bash
npm test
```

Les tests vérifient notamment les 300 phrases, la répartition des temps, les alternatives, l'unicité des propositions, les élisions, le tirage de 10 questions et le mélange des choix.

## Structure

```text
index.html             Écrans d'accueil, de quiz et de résultat
styles.css             Mise en forme responsive
data/questions.js      Banque de 300 phrases avec le temps attendu
js/quiz.js             Logique pure de tirage et de mélange
js/app.js              État de la partie et rendu DOM
server.js              Prévisualisation locale
tests/                 Tests automatiques Node.js
```

## Passage à React

Les trois sections HTML correspondent aux futurs composants `StartScreen`, `QuizScreen` et `ResultScreen`. Les modules `data/questions.js` et `js/quiz.js` utilisent des exports ES standard et pourront être importés directement dans React. L'état porté par `js/app.js` (`quiz`, `currentIndex`, `score`, `answers` et `locked`) pourra ensuite être déplacé dans des hooks React sans réécrire la banque de phrases ni le moteur du quiz.
