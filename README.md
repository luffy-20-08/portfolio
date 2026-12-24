# Portfolio

Himanshu Prafull Shinde's portfolio: https://luffy-20-08.github.io/portfolio/

Plain HTML, CSS and JavaScript, with no build step. To run it locally:

```
python -m http.server 8000
```

Then open http://localhost:8000.

| File | What it holds |
| --- | --- |
| `index.html` | All page text, plus the one-page CV that prints with Ctrl+P |
| `styles.css` | Dark and light themes, layout, print styles |
| `app.js` | Hero scene, theme switch and the three project demos |
| `musify.webp` | Picture of the Musify window, from the [musify](https://github.com/luffy-20-08/musify) site |
| `lab/clips.js` | Port of the scoring rule in [clipping](https://github.com/luffy-20-08/clipping), with a sample stream |
| `lab/forest.js` | The 300-tree model from [machine_mantainance](https://github.com/luffy-20-08/machine_mantainance), exported from scikit-learn |
| `lab/payment-parser.js` | Copy of `public/js/paymentParser.js` from [wallet](https://github.com/luffy-20-08/wallet) |

Page text appears in two places: the page itself and the `.cv` block at the end of `index.html`. Update both.
