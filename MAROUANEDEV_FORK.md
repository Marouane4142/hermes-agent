# MarouaneDev Fork — Hermes Agent (Liquid Glass & Multi-Thèmes)

Fork personnel de `NousResearch/hermes-agent` aligné sur le design system **MarouaneDev Liquid Glass** (Webapp + Desktop Electron), conçu pour rester **facilement rebasable** à chaque nouvelle version officielle de Hermes.

## 1. Architecture de branche & Rebase sans friction

- `origin` : `https://github.com/Marouane4142/hermes-agent` (ton fork)
- `upstream` : `https://github.com/NousResearch/hermes-agent` (dépôt officiel Nous Research)
- `main` : miroir strict de `upstream/main` (jamais de commit MarouaneDev dessus)
- `marouanedev` : ta branche de travail contenant la couche Liquid Glass et tes personnalisations

### Mettre à jour quand Hermes sort une nouvelle version

```powershell
# Simulation sans modifier l'arbre
.\scripts\marouanedev\rebase-upstream.ps1 -DryRun

# Rebase propre sur upstream/main (ou sur un tag précis comme -TargetRef v1.0.4)
.\scripts\marouanedev\rebase-upstream.ps1

# Rebase + publication sur ton fork GitHub
.\scripts\marouanedev\rebase-upstream.ps1 -Push
```

## 2. Points d'accroche minimaux (Surface de conflit quasi nulle)

98 % du code MarouaneDev vit dans des fichiers dédiés qui ne sont jamais touchés par upstream :

- `apps/desktop/src/themes/marouanedev/themes.ts` — les 5 thèmes MarouaneDev (sombre + clair, WCAG AA >= 4.5)
- `apps/desktop/src/themes/marouanedev/liquid-glass.css` — la surcouche optique Liquid Glass compatible avec **tous** les thèmes Hermes (Dark & Light, repli accessibilité `prefers-reduced-transparency` et `prefers-reduced-motion`)
- `apps/desktop/src/themes/marouanedev/fonts/*.woff2` — les 6 polices locales MarouaneDev (`Manrope`, `Instrument Serif`, `Space Grotesk`, `Barlow Condensed`, `IBM Plex Sans`, `IBM Plex Mono`)
- `apps/desktop/src/themes/marouanedev/liquid-glass.test.ts` — tests Vitest automatisés (enregistrement, WCAG AA, tokens optiques)
- `scripts/marouanedev/` — scripts PowerShell de rebase et de build

Seuls **2 fichiers upstream** portent un branchement chirurgical :

1. `apps/desktop/src/themes/presets.ts` : import + spread de `MAROUANEDEV_THEMES` et garde dans `skinInShell`
2. `apps/desktop/src/app/redesign/tokens/index.css` : 1 ligne `@import '../../../themes/marouanedev/liquid-glass.css';`

## 3. Les 5 thèmes MarouaneDev Liquid Glass intégrés

Tous disponibles directement dans **Paramètres -> Apparence** (Desktop & Webapp) ainsi que dans la palette de commandes :

| Identifiant | Nom affiché | Palette sombre | Optique & Polices |
| --- | --- | --- | --- |
| `mdv-obsidian` | MarouaneDev · Obsidian Glass | `#0B0B0C` / `#19191C` / Or doux `#C8A96B` | Blur `16px`, grille verticale discrète, Space Grotesk + IBM Plex Sans |
| `mdv-orbital` | MarouaneDev · Orbital | `#131725` / `#232A42` / Indigo `#8A9BFF` | Blur `20px`, Manrope + Instrument Serif |
| `mdv-prisme` | MarouaneDev · Prisme | `#100C1B` / `#291A3E` / Violet `#BB8AFC` + Rose `#F77CB5` | Blur `18px`, saturation `175%`, Space Grotesk |
| `mdv-onyx` | MarouaneDev · Onyx | `#141818` / `#242C2B` / Lime `#C8F570` + Jade `#7FAD9E` | Blur `12px`, Barlow Condensed + Manrope |
| `mdv-crepuscule` | MarouaneDev · Crépuscule | `#211723` / `#3C2A3E` / Cuivre rosé `#F0AA8F` + Mauve `#C496DB` | Blur `22px`, Instrument Serif + Manrope |

En complément, la surcouche Liquid Glass s'adapte dynamiquement à **tous les thèmes natifs de Hermes** (Portal, Catppuccin, Everforest, Midnight, Noir, Slate, Cyberpunk…) en mode sombre comme en mode clair.

## 4. Tests et Build (Webapp + Desktop)

```powershell
# Lancer les tests unitaires des thèmes (upstream + MarouaneDev WCAG AA)
.\scripts\marouanedev\build-marouanedev.ps1 -Target tests

# Construire la Webapp et la déployer sur ton instance Hermes locale (:9120)
.\scripts\marouanedev\build-marouanedev.ps1 -Target webapp -DeployToLocalHermes

# Construire la Webapp + le bundle Electron Desktop
.\scripts\marouanedev\build-marouanedev.ps1 -Target all
```
