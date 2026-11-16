# Répète après moi

Page d'entraînement oral pour le programme d'anglais sur 52 semaines, avec deux exercices :

- **Répéter** : la page lit la phrase anglaise, on la répète au micro.
- **Traduire** : la page affiche et lit la phrase en français, on la dit en anglais.

Le micro passe par la Web Speech API (Chrome) ; la page vérifie les mots prononcés.

- `index.html` : la page. Elle ne change pas d'une séance à l'autre.
- `phrases.json` : les phrases, rangées par phase, semaine et séance. C'est le seul fichier à modifier après chaque séance.

Le site est déployé sur Netlify à chaque push sur `main`.

## Ajouter les phrases d'une séance

Ajouter une entrée dans `phrases.json`, sous la bonne phase :

1. Si la semaine n'existe pas encore, l'ajouter dans `weeks` de la phase.
2. Ajouter la séance à la fin de `lessons` de la semaine.
3. Ne jamais modifier ni réutiliser l'`id` d'une phrase existante : la progression de l'utilisateur est enregistrée par `id`.

```json
{
  "id": "p1-s02",
  "number": 2,
  "title": "Present perfect continu",
  "lessons": [
    {
      "id": "p1-s02-l3",
      "seance": 3,
      "title": "Have been working",
      "date": "2026-11-17",
      "phrases": [
        {
          "id": "p1-s02-l3-01",
          "en": "I have been working on this widget since Monday.",
          "fr": "Je travaille sur ce widget depuis lundi.",
          "key": "have been + -ing"
        }
      ]
    }
  ]
}
```

Conventions :

- Semaine : `id` = `p<phase>-s<numéro de semaine sur 2 chiffres>`, `number` = numéro de la semaine dans le programme (1 à 52).
- Séance : `id` = `<id de la semaine>-l<numéro de séance>`, `seance` = numéro global de la séance (1, 2, 3…).
- Phrase : `id` = `<id de la séance>-<numéro sur 2 chiffres>`. `en` = la phrase corrigée, `fr` = sa traduction, `key` = le point de grammaire en quelques mots.
- `alternatives` (facultatif) : d'autres traductions anglaises correctes de `fr`, acceptées en mode Traduire. Y mettre les variantes naturelles (*boss* pour *manager*, *started* pour *began*), jamais une phrase qui contourne le point de grammaire travaillé.
- Phases : `p1` semaines 1 à 13, `p2` semaines 14 à 26, `p3` semaines 27 à 39, `p4` semaines 40 à 52.

Avant de pousser, vérifier le fichier :

```sh
node scripts/check.mjs
```

## Tester en local

```sh
npx serve .
```

Un fichier ouvert directement (`file://`) ne peut pas charger `phrases.json`.
