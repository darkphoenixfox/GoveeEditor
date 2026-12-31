# Curtain Studio

**[Open Curtain Studio in your browser](https://darkphoenixfox.github.io/GoveeEditor/)**

Draw and animate pixel art for Govee LED curtains and export looping GIFs for Govee Home. Use the online editor without installing anything, or [run it offline](#run-locally). Use **Save** to keep an editable copy of your project before closing the tab.

![Curtain Studio editing a heart-shaped firework on the 30 × 32 Pro grid, with the drawing tools, layers and animation timeline visible](curtain-studio.png)

## Examples

Both examples are drawn directly on the **Curtain Lights Pro** grid. The previews are enlarged for readability. Download the original 30 × 32 GIFs or open the editable projects in Curtain Studio.

| Happy 2027 | Starlight Fireworks |
| :---: | :---: |
| <img src="Happy%202027%20-%20Gradient%20-%2030x32.gif" width="240" height="256" alt="Scrolling icy blue and gold lettering with fireworks"> | <img src="Starlight%20Fireworks%20-%2030x32.gif" width="240" height="256" alt="A heart, star, butterfly and smiley face burst into a starry sky"> |
| [30 × 32 GIF](Happy%202027%20-%20Gradient%20-%2030x32.gif) · [Editable project](Happy%202027%20-%20Gradient.curtain.json) | [30 × 32 GIF](Starlight%20Fireworks%20-%2030x32.gif) · [Editable project](Starlight%20Fireworks.curtain.json) |

## Run locally

1. Select **Code → Download ZIP** on GitHub and extract the entire folder.
2. Open **index.html** in Edge or Chrome. Keep the JavaScript and CSS files alongside it.
3. Choose **New** for a blank animation, or **Open** and select a `.curtain.json` example from the extracted folder.
4. Press **Space** to play or pause. Use **Save** to download an editable copy of your project.

You can also launch the editor from PowerShell in the extracted folder.

```powershell
Start-Process .\index.html
```

The editor needs no installation, server or build step. Run `node gradient.cjs` or `node starlight.cjs` to regenerate the example files. Add `--scaled` to also create a 150 × 160 version.

## Choose your curtain

Select the model and grid under **New** or use the selector above the canvas. Dimensions are columns × rows. Each cell represents one LED.

| Model | Canvas | LEDs | Export sizes |
| --- | --- | ---: | --- |
| [Curtain Lights Pro](https://us.govee.com/products/govee-curtain-lights-pro), one panel (default) | 30 × 32 | 960 | **30 × 32 native (recommended)** or 150 × 160 |
| Curtain Lights Pro, two panels | 60 × 32 | 1,920 | 60 × 32 or 300 × 160 |
| Curtain Lights Pro, three panels | 90 × 32 | 2,880 | 90 × 32 or 450 × 160 |
| [Curtain Lights 2](https://eu.govee.com/products/govee-curtain-lights-2), H70B3 | 20 × 26 | 520 | 20 × 26 plus crop presets |
| Curtain Lights 2, H70B4 | 40 × 26 | 1,040 | 40 × 26 |
| Curtain Lights 2, H70B5 | 60 × 26 | 1,560 | 60 × 26 |

Older Curtain Lights 2 projects open at their original size. To change grids, select **Center and crop** to keep the pixel scale or **Stretch** to fill the new canvas.

## Create an animation

- Paint pixels, draw shapes, fill regions or import a still image. Choose fit, crop or stretch and smooth or nearest-pixel scaling.
- Duplicate frames, adjust playback speed and enable onion skinning to see the preceding frame. Use layers to separate backgrounds, lettering and effects.
- Add **Scrolling text** and adjust font, weight, size, spacing, speed and direction. Choose solid colors, gradients or alternating word colors. Click **T** on the layer to edit it.
- Add **Fireworks** and choose up to four colors, burst radius, frequency and placement in front of or behind text. Click **✳** to edit the effect. Snow, blink and explode effects are also available.

## Preview the curtain

![Curtain Studio’s Preview tab showing Sunset Lake on a simulated 30 × 32 LED curtain, with lighting and viewing angle controls beside the animation](curtain-preview.png)

Select **Preview** to play the animation on simulated LED strands. Drag sideways to change the viewing angle, double-click to face the curtain straight on, or use the full-screen button. Press **Space** to pause and use the timeline to inspect individual frames.

Adjust brightness, light bleed and room light to see how nearby colors blend. The initial spacing is estimated from the panel dimensions. Expand **LED spacing (mm)** to enter measured center-to-center distances. Preview settings only affect the simulation. The exported GIF keeps the original pixel colors and grid.

## Export to Govee Home

**For a single Curtain Lights Pro panel, choose 30 × 32 · Pro native** next to **Export GIF**. Both example GIFs were tested on a Curtain Lights Pro using Govee Home for Android. They loaded pixel-perfect, with one pixel per LED and no cropping or upscaling required.

- **Pro native** also supports 60 × 32 for two panels and 90 × 32 for three panels.
- **Pro 5×** is an optional enlarged export that expands each cell into a solid 5 × 5 block.
- **Curtain Lights 2** supports native exports at all three sizes. The 20 × 26 grid also offers Android crop (220 × 234), square (260 × 260) and two 15:16 test sizes (150 × 160 and 30 × 32).

Transfer the GIF to your phone, open the curtain's DIY controls in Govee Home and import the GIF. Check the edges in the crop preview before confirming. The Android preset approximates an observed crop box. Actual mapping may vary by app version and curtain model.

GIF supports 256 colors per frame. The editor preserves the composite colors within that limit and asks before reducing colors on frames that exceed it. Keep the project file to preserve layers and settings.

Curtain Studio is an independent project unaffiliated with Govee.

## License

Released under the [MIT License](LICENSE).
