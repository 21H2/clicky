# Licensing and asset inventory

The [project license](../LICENSE) retains the original copyright and MIT permission text from [Stick It Up](https://github.com/Sam721166/stick-it-up). It adds a separate 2026 notice for Umesh Sharma's original work. Keep both notices and the MIT grant when distributing substantial copies. The footer credits Samiran De for the showcase design and links to [Umesh Sharma](https://umesh.lol) for Clicky.

| Distributed material | Origin and license | Where the notice travels |
| --- | --- | --- |
| Adapted showcase, Clicky source, styles and examples | [Stick It Up](https://github.com/Sam721166/stick-it-up) and Clicky, MIT | LICENSE in the repository and package. Generated registry files carry the full text. The site includes license.txt and the gallery license section. |
| Controls, illustration surfaces, brand graphics and audio | Local CSS, inline shapes, browser text glyphs and original Web Audio synthesis | Project MIT. No downloaded hardware artwork, proprietary device icons, sticker pack, audio recordings or external sample files were found in the shipping surfaces. |
| Preview card and screenshots | [Rendered locally](../scripts/screenshots.mjs) from the showcase | Retain these credits with redistributed showcase assets. |
| Geist and Geist Mono Latin variable webfonts | [Geist Project Authors](https://github.com/vercel/geist-font), SIL OFL 1.1, via Fontsource | Unmodified WOFF2 assets. The original [Geist](../site/FONT-LICENSE.txt) and [Mono](../site/MONO-LICENSE.txt) licenses are in the gallery and notice bundle. No font files in npm or registry items. |
| GitHub mark | [Primer Octicons 19.44.0](https://github.com/primer/octicons), MIT | The unmodified mark links to Clicky’s repository. Its [license](../site/OCTICONS-LICENSE.txt) ships with the site and offline notices. |
| Interface icons | [Lucide](https://github.com/lucide-icons/lucide/blob/main/LICENSE), ISC with MIT for included Feather artwork | The full installed package license covers both sets. |
| Browser runtime and generated utility styles | React, React DOM, Scheduler and Tailwind CSS, MIT | Installed license texts are bundled with the showcase. React and React DOM are peer dependencies of the library. |

[The notice generator](../scripts/notices.ts) reads the installed distributions, including copyright details. Both the [hosted notices](https://clicky.umesh.lol/notices.txt) and standalone HTML carry those texts. Build and test tools stay out of the package. The release audit compares the tarball with the explicit allowlist. Recheck assets, licenses and package contents on dependency updates.

Names of hardware products describe interaction references. Clicky has no manufacturer affiliation. Its sensor simulates a key press, with no fingerprint capture or authentication.
