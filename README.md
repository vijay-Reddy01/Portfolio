# Vijay Challa · Portfolio

Full Stack Developer · AWS Certified Developer – Associate · Hyderabad, India

**[View the live site](https://vijay-reddy01.github.io/Portfolio/)** · [LinkedIn](https://www.linkedin.com/in/vijay-challa-706183293/) · [Email](mailto:vijaychalla07@gmail.com)

## Preview

![Animated tour of the portfolio](screenshots/demo.gif)

![Portfolio home screen on desktop](screenshots/desktop.png)

<details>
<summary>Full page</summary>

![Full portfolio page](screenshots/desktop-full.png)

</details>

<details>
<summary>Mobile view</summary>

<img src="screenshots/mobile.png" alt="Portfolio on a phone" width="320">

</details>

## Code

HTML, CSS and JavaScript, with a 3D hero built on [Three.js](https://threejs.org). The bundled file is committed, so there is no build step to view the site.

| File | What it holds |
| --- | --- |
| [`index.html`](index.html) | Page content |
| [`assets/style.css`](assets/style.css) | Design and responsive layout |
| [`assets/script.js`](assets/script.js) | Scroll, project deck and tilt animations |
| [`src/hero3d.js`](src/hero3d.js) | 3D scene source |

After editing the 3D scene, rebuild it:

```
npm install --no-save three esbuild
npx esbuild src/hero3d.js --bundle --minify --format=iife --outfile=assets/hero3d.js
```

To run it locally, open `index.html` in a browser.
