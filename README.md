# نور · Nour

**Plateforme de jeux et de devoirs d'arabe pour le primaire (3e, 4e et 5e année).**
Le site est entièrement en arabe, s'affiche de droite à gauche et fonctionne sur ordinateur, téléphone et tableau interactif.

| Page | Pour qui | Contenu |
|---|---|---|
| `index.html` | tout le monde | page d'accueil, avec deux portes : élève et prof |
| `eleve.html` | élève | connexion avec son **code personnel** (6 caractères), ses devoirs, ses étoiles, son avatar, un entraînement libre |
| `prof.html` | prof | compte prof, classes, élèves et codes (avec cartes à imprimer), devoirs, tableau des résultats |
| `classe.html` | prof en classe | groupes à tour de rôle, tous les groupes en même temps, duel au tableau, pluie de mots, roue des prénoms |

Il y a 6 types de jeux : pluie de mots, QCM, vrai/faux, compléter, remettre en ordre et relier.
Pour le son, on peut choisir entre des effets seuls, un rythme de daf léger ou un nachid sans instruments (voir plus bas).

---

## 1. Essayer tout de suite (mode démo)

Ouvre `index.html` dans un navigateur.
Tant que `config.js` contient encore `XXXX`, Nour fonctionne en **mode démo** : tout est enregistré **sur cet appareil uniquement**. Dans l'espace prof, n'importe quel e-mail et mot de passe fonctionnent, et une classe d'exemple de 8 élèves est créée automatiquement.

## 2. Mettre le site en ligne avec GitHub Pages (gratuit)

1. Sur GitHub, ouvre ton dépôt et clique sur **Add file → Upload files**.
2. Glisse **tout le contenu** de ce dossier (`index.html`, `eleve.html`, `prof.html`, `classe.html`, `config.js`, les dossiers `assets` et `supabase`, `robots.txt`, `sitemap.xml`, `.nojekyll`). Clique ensuite sur **Commit changes**.
3. Va dans **Settings → Pages**. Dans *Source*, choisis **Deploy from a branch**, puis la branche `main` et le dossier `/ (root)`. Clique sur **Save**.
4. Après 1 à 2 minutes, le lien apparaît, par exemple `https://TON-NOM.github.io/nour/`.

## 3. Brancher la vraie base de données (Supabase, gratuit)

C'est cette étape qui permet à chaque élève de se connecter depuis chez lui avec son code, et au prof de voir les résultats automatiquement.

1. Crée un compte sur <https://supabase.com>, puis clique sur **New project** (choisis la région la plus proche, par exemple Europe).
2. Ouvre **SQL Editor → New query**, colle tout le contenu de `supabase/schema.sql`, puis clique sur **Run**.
3. Ouvre **Project Settings → API** et copie le **Project URL** ainsi que la clé **anon public**.
4. Ouvre `config.js` sur GitHub (icône crayon), remplace les deux `XXXX` par ces valeurs, puis clique sur **Commit**.
5. Ouvre **Authentication → URL Configuration** et mets ton lien GitHub Pages dans **Site URL**. Les liens de confirmation par e-mail renverront alors vers ton site.

La clé « anon public » peut se trouver dans le site sans danger : ce sont les règles de sécurité de `schema.sql` (RLS) qui protègent les données. Chaque prof ne voit que ses classes, ses élèves et ses résultats. Un élève ne peut que lire ses propres devoirs et envoyer ses résultats.
Ne mets **jamais** la clé `service_role` dans le site.

## 4. Apparaître sur Google

1. Dans `sitemap.xml` et `robots.txt`, remplace `TON-NOM.github.io/nour` par ton vrai lien.
2. Va sur **Google Search Console** (<https://search.google.com/search-console>), ajoute ton lien avec **Ajouter une propriété → Préfixe d'URL**, et valide la propriété avec la méthode « balise HTML ». Ajoute la balise `<meta>` donnée par Google dans `index.html`, juste après `<title>`.
3. Dans **Sitemaps**, envoie `sitemap.xml`. Google indexe généralement le site en quelques jours, mais cela peut prendre plusieurs semaines.

## 5. Musique halal

- Par défaut, il n'y a **que des effets sonores** courts : clic, réussite, erreur, victoire.
- Le bouton haut-parleur (en haut de chaque page) permet de choisir un **rythme de daf léger** pendant les jeux, ou un **nachid sans instruments**.
- Pour le nachid, place un fichier `assets/audio/nachid.mp3` dans le dépôt : il sera utilisé automatiquement. Le prof peut aussi choisir un fichier depuis son appareil dans le même menu.

## 6. Créer une pluie de mots (exemple : champ lexical de la maison)

Dans **Espace prof → Nouveau devoir**, choisis le type **مطر الكلمات** et remplis les champs :
- Consigne : `التقط كلمات حقل «البيت»`
- Mots corrects : `مروحة، مصباح، سرير، باب، نافذة، كرسي`
- Intrus : `أسد، قطار، سحابة`

Pendant le jeu, les mots tombent. L'élève touche les bons mots (+10) et évite les intrus (−5). En classe, la même pluie se joue en **duel au tableau** : l'écran est coupé en deux et le meilleur score gagne.

## 7. Avant de proposer Nour à une école ou à un ministère

- **Protection des enfants** : utilisez seulement le prénom des élèves. Supabase permet de choisir la région des serveurs, et il est possible de fournir une politique de confidentialité.
- **Questions** : la banque fournie est un point de départ. Faites-la vérifier par un enseignant et adaptez-la au programme officiel du pays.
- **Volume** : l'offre gratuite de Supabase suffit pour quelques classes. Pour tout un pays, il faudra passer à l'offre payante, qui permet aussi d'avoir son propre nom de domaine.

---
العلم نور ✦
