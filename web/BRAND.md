# TellBoss Brand

**Emotion:** calm + confident  
**Metaphor:** clear signal → right person  
**Source craft:** [emilkowalski/skills · apple-design](https://github.com/emilkowalski/skills/tree/main/skills/apple-design)

## Voice
Short, plain, operational. No hype. One idea per block.

## Wordmark
`Tell` in ink + `Boss` in signal blue. Display face: **Sora**. UI/body: **Plus Jakarta Sans**.

## Color
| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#EEF1F5` | Page ground |
| Surface | `#F7F8FB` | Alternating sections |
| Ink | `#12151A` | Text, primary buttons |
| Signal | `#2563EB` | Brand accent, focus, live status |

## Motion
Critically damped springs (`bounce: 0`). Press feedback on `pointer-down` (`scale: 0.97`). Translucent nav with `backdrop-filter`. Honor `prefers-reduced-motion` / `prefers-reduced-transparency`.

## Tokens
Implemented in `src/brand.css`.
