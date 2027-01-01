# Third-party images: sources

Every institution logo, journal cover and news photo on the site is listed
here: what it shows, where it came from, when it was fetched and whether the
owner approved it. Collaborator portraits are logged separately in
[content/collaborators/sources.md](../collaborators/sources.md).

Originals and review sheets stay in the git-ignored `inbox/` next to this
file. Only approved, processed copies are published, in
`assets/media/logos/`, `assets/media/journals/` and `assets/media/awards/`.
Rules: [guideline/privacy.md](../../guideline/privacy.md).

- **Logos** only identify a real affiliation or partner named in the CV. They
  never imply endorsement. The confidential industrial partner has no logo.
- **Covers and news photos** come only from the publisher's or the
  university's own pages.
- An image is removed at once if its owner asks.

## Institution logos (`assets/media/logos/<id>.png`, transparent, longest side 256)

Official logos in their official colours, transparent, with no tile. Prepared
by rasterising (SVG or PDF), cropping, trimming, resizing to 252px plus a 2px
transparent border, stripping metadata, then lossless `zopflipng`. Nothing was
recoloured. `mono` (white in the dark theme) as in `assets/data/orgs.json`.
Replaced on 2026-12-05 (the earlier tiles, grey versions and recoloured
emblems were deleted).

| Id | Organisation | Shows | Source (exact file) | Mono | Fetched | Status |
| --- | --- | --- | --- | --- | --- | --- |
| sdu | University of Southern Denmark | "SDU" and the apple branch (current site logo) | <https://www.sdu.dk/en>, inline SVG in the site header | yes | 2026-12-05 | approved 2026-12-05 |
| kyoto | Kyoto University | emblem, #16356E | <https://upload.wikimedia.org/wikipedia/commons/a/a5/Kyoto_University_emblem.svg> (matches the Kyoto VI guidebook) | yes | 2026-12-05 | approved 2026-12-05 |
| tue | Eindhoven University of Technology | "TU/e" mark, red | <https://upload.wikimedia.org/wikipedia/commons/6/67/Eindhoven_University_of_Technology_logo_new.svg>, cropped to the mark | no (red stays red) | 2026-12-05 | approved 2026-12-05 |
| sorbonne | Sorbonne Université | "S" emblem, navy | <https://www.sorbonne-universite.fr/sites/default/files/media/2019-10/logo_4.svg>, cropped to the emblem | yes | 2026-12-05 | approved 2026-12-05 |
| brown | Brown University | coat of arms, full colour | <https://policy.brown.edu/sites/default/files/policy/related/Brown_Visual_Identity_Policy_2016-07-22.pdf>, p. 25, rendered at 1200 dpi | no | 2026-12-05 | approved 2026-12-05 |
| paderborn | Paderborn University | emblem, current four-blue identity | <https://www.uni-paderborn.de/_assets/41f313ddc60e6583fa91411440628db0/Dist/Media/images/upb-logo-en.svg>, cropped to the emblem | no | 2026-12-05 | approved 2026-12-05 |
| osaka | Osaka University | symbol, #2D287F | <https://www.osaka-u.ac.jp/assets/images/header/logo_for_folder.svg>, cropped to the symbol | yes | 2026-12-05 | approved 2026-12-05 |
| utokyo | University of Tokyo | ginkgo symbol | <https://upload.wikimedia.org/wikipedia/commons/d/d8/University_of_Tokyo_symbol.svg> (colours match the site footer logo) | no | 2026-12-05 | approved 2026-12-05 |
| usp | University of São Paulo | "USP" logotype, black | <https://upload.wikimedia.org/wikipedia/commons/4/4b/Webysther_20160310_-_Logo_USP.svg> (credited to USP's identity office) | yes | 2026-12-05 | approved 2026-12-05 |
| denso | DENSO | wordmark, red | <https://upload.wikimedia.org/wikipedia/commons/8/8f/Denso.svg>, tagline cropped off | no (red stays red) | 2026-12-05 | approved 2026-12-05 |
| aisin | AISIN | wordmark, #001A72 | <https://www.aisin.com/jp/assets/img/common/logo.svg> | yes | 2026-12-05 | approved 2026-12-05 |
| ctipc | CTIPC (France) | "I P C" squares | <https://www.ct-ipc.com/wp-content/uploads/2022/10/logo-ipc.png> (press page "Logo HD"), white padding removed | no | 2026-12-05 | approved 2026-12-05 |
| usst | University of Shanghai for Science and Technology | emblem, red | <https://www.usst.edu.cn/_upload/article/images/28/de/8bd2ff3e43f8912b073f190bda2a/5e561887-f5ff-4c59-8be4-a354a558a31d.jpg> (上理标识 page), white background removed with a circular mask | no | 2026-12-05 | approved 2026-12-05 |
| xjtu | Xi’an Jiaotong University | standard colour emblem, red | <http://vi.xjtu.edu.cn/images/a1-3jdxhred.png> (XJTU VI system) | no (red stays red) | 2026-12-05 | approved 2026-12-05 |
| sdust | Shandong University of Science and Technology | emblem, blue | <https://zs.sdust.edu.cn/images/logo.png>, cropped (96px source: soft at 2×) | no | 2026-12-05 | approved 2026-12-05 |
| whu | Wuhan University | standard emblem | <https://www.whu.edu.cn/new2024/wdbsxz/xiaohui.zip>, `1.1-标准校徽.png` (武大标识 page) | no | 2026-12-05 | approved 2026-12-05 |
| scut | South China University of Technology | 2022 emblem on its white disc | <https://www.scut.edu.cn/_upload/article/images/16/02/3166fd1b4c8cb0148ec56c04f071/8ab1bcf6-62d8-47c0-bff4-0ce88872dbd7.jpg> (学校标识 page), circular mask (the transparent file's see-through ring vanishes in the dark theme) | no | 2026-12-05 | approved 2026-12-05 |
| ljmu | Liverpool John Moores University | current logo: liver bird and name, navy | <https://www.ljmu.ac.uk/-/media/ljmu/logos/ljmulogotransparent2.gif>, white made transparent | yes | 2026-12-05 | approved 2026-12-05 |

No logo image: **Airthium** (airthium.com sets “AIRTHIUM” as styled text; the
logo cloud shows it as a text wordmark).

## Journal covers (`assets/media/journals/<id>.jpg`, 240 × 320, q82)

Elsevier covers come from Elsevier's cover server
(`https://ars.els-cdn.com/content/image/X<ISSN>.jpg`, the image ScienceDirect
shows on each journal page). Springer covers come from
`https://media.springernature.com/w300/springer-static/cover/journal/<id>.jpg`,
the `og:image` of each journal's SpringerLink page.

| Id | Journal | ISSN, Springer id or source | Fetched | Status |
| --- | --- | --- | --- | --- |
| ijhmt | Int. J. Heat Mass Transf. | 0017-9310 | 2026-12-05 | approved 2026-12-05 |
| amm | Appl. Math. Model. | 0307-904X | 2026-12-05 | approved 2026-12-05 |
| cmes | Comput. Model. Eng. Sci. | 1526-1492 | 2026-12-05 | approved 2026-12-05 |
| cs | Compos. Struct. | 0263-8223 | 2026-12-05 | approved 2026-12-05 |
| smo | Struct. Multidiscip. Optim. | Springer 158 | 2026-12-05 | approved 2026-12-05 |
| cmame | Comput. Methods Appl. Mech. Eng. | 0045-7825 | 2026-12-05 | approved 2026-12-05 |
| camwa | Comput. Math. Appl. | 0898-1221 | 2026-12-05 | approved 2026-12-05 |
| ned | Nucl. Eng. Des. | 0029-5493 | 2026-12-05 | approved 2026-12-05 |
| est | J. Energy Storage | 2352-152X | 2026-12-05 | approved 2026-12-05 |
| ichmt | Int. Commun. Heat Mass Transf. | 0735-1933 | 2026-12-05 | approved 2026-12-05 |
| es | Eng. Struct. | 0141-0296 | 2026-12-05 | approved 2026-12-05 |
| am | Addit. Manuf. | 2214-8604 | 2026-12-05 | approved 2026-12-05 |
| ewc | Eng. Comput. | Springer 366 | 2026-12-05 | approved 2026-12-05 |
| aes | Adv. Eng. Softw. | 0965-9978 | 2026-12-05 | approved 2026-12-05 |
| cas | Comput. Struct. | 0045-7949 | 2026-12-05 | approved 2026-12-05 |
| ate | Appl. Therm. Eng. | 1359-4311 | 2026-12-05 | approved 2026-12-05 |
| ijhff | Int. J. Heat Fluid Flow | 0142-727X | 2026-12-05 | approved 2026-12-05 |
| fead | Finite Elem. Anal. Des. | 0168-874X | 2026-12-05 | approved 2026-12-05 |

| eo | Eng. Optim. | <https://www.tandfonline.com/action/showCoverImage?journalCode=geno20> (200 × 285 source, slightly soft) | 2026-12-05 | approved 2026-12-05 |
| ijnmf | Int. J. Numer. Methods Fluids | <https://onlinelibrary.wiley.com/action/showCoverImage?journalCode=10970363> | 2026-12-05 | approved 2026-12-05 |
| jmd | J. Mech. Des. | <https://www.asme.org/getmedia/25c0b044-973b-42f1-bb36-cafac5275255/17_Journal_MD-icon-150.jpg> (ASME series cover, front face flattened from the 3-D mock-up) | 2026-12-05 | approved 2026-12-05 |
| jam | J. Appl. Mech. | <https://www.asme.org/getmedia/ca19c032-54b5-4fae-8efc-b1161b3db29d/03_Journal_AM-icon-150.jpg> (as jmd) | 2026-12-05 | approved 2026-12-05 |

Venues without a printed cover show their official logo
(`assets/media/journals/<id>.png`, transparent, longest side 400, on a white
card; `data-cover-kind="logo"`):

| Id | Venue | Source (exact file) | Fetched | Status |
| --- | --- | --- | --- | --- |
| joss | JOSS | <https://joss.theoj.org/logo_large.jpg> (the site's `og:image`), white made transparent | 2026-12-05 | approved 2026-12-05 |
| itherm | IEEE ITherm | <https://www.ieee-itherm.net/wp-content/uploads/ITherm-2027-Denver-WordPress-Header-Right-Aligned-2500x400-2.png>, edition line cropped off | 2026-12-05 | approved 2026-12-05 |
| srep | Sci. Rep. | <https://media.springernature.com/full/nature-cms/uploads/product/srep/header-d3c533c187c710c1bedbd8e293815d5f.svg> (journal header wordmark) | 2026-12-05 | approved 2026-12-05 |

Designed tile, no image: **Electron. Res. Arch.** (AIMS Press offers only a
square graphic without the journal title; waiting for the owner to supply a
cover).

## Award photos (`assets/media/awards/<id>.jpg`, 800 × 450, q80)

| Id | What it shows | Source page (`og:image`) | Processing | Fetched | Status |
| --- | --- | --- | --- | --- | --- |
| issmo-springer-2025 | The owner in an SDU auditorium | <https://www.sdu.dk/en/forskning/sdumechanicalengineering/sdume-nyheder/issmo-springer-prize-2025> | centre crop to 16:9 | 2026-12-05 | approved 2026-12-05 |
| itherm-best-paper-2025 | The ITherm 2025 Bar-Cohen Best Paper Award plaque | <https://www.sdu.dk/da/forskning/sdumechanicalengineering/sdume-nyheder/best-paper-award> | centre crop to 16:9 | 2026-12-05 | approved 2026-12-05 |

## Composer drawings (`assets/img/composers/<key>.svg`, 600 × 600 units)

Line drawings made for this site, in the loose marker style of the drawing the
owner's wife made of them. Each composer was drawn over a public-domain
portrait; the portraits themselves are not published. The stroke lists and the
script that draws them stay in `content/piano/inbox/drawings/`. The Chinese
pieces have clouds and the moon (after 彩云追月) instead of a person, because
photographs of modern Chinese composers are under copyright.

| Key | Shows | Drawn over | Added | Status |
| --- | --- | --- | --- | --- |
| haydn | Joseph Haydn | Thomas Hardy, oil, 1791, <https://commons.wikimedia.org/wiki/File:Joseph_Haydn.jpg> | 2027-01-01 | approved 2027-01-01 |
| mozart | Wolfgang Amadeus Mozart | Barbara Krafft, oil, 1819, <https://commons.wikimedia.org/wiki/File:Wolfgang-amadeus-mozart_1.jpg> | 2027-01-01 | approved 2027-01-01 |
| beethoven | Ludwig van Beethoven | Joseph Karl Stieler, oil, 1820, <https://commons.wikimedia.org/wiki/File:Beethoven.jpg> | 2027-01-01 | approved 2027-01-01 |
| schubert | Franz Schubert | Wilhelm August Rieder, oil, 1875, <https://commons.wikimedia.org/wiki/File:Franz_Schubert_by_Wilhelm_August_Rieder_1875.jpg> | 2027-01-01 | approved 2027-01-01 |
| chopin | Frédéric Chopin | Louis-Auguste Bisson, photograph, 1849, <https://commons.wikimedia.org/wiki/File:Frederic_Chopin_photo.jpeg> | 2027-01-01 | approved 2027-01-01 |
| chinese | Clouds and the moon | own design, no model | 2027-01-01 | approved 2027-01-01 |

## Documents (`assets/files/<name>.pdf`)

The two CV PDFs are compiled from the LaTeX and not listed here.

| File | What it is | Source | Processing | Added | Status |
| --- | --- | --- | --- | --- | --- |
| ISSMO_Newsletter_2026_HaoLi.pdf | Page 9 of the ISSMO newsletter 2026: the ISSMO / Springer Prize feature | extracted and supplied by the owner | none | 2027-01-01 | approved 2027-01-01 |
