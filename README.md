# Curtain Studio

Draw and animate pixel art for Govee LED curtains. Curtain Studio runs offline in a desktop browser and exports looping GIFs for Govee Home.

## Examples

Both animations were designed on a 20 × 26 LED grid. The previews below are the 220 × 234 Android exports.

| Happy 2027 | Starlight Fireworks |
| :---: | :---: |
| ![Scrolling blue and gold Happy 2027 lettering with foreground fireworks](Happy%202027%20-%20Gradient%20-%20Android.gif) | ![Fireworks form a heart, star, butterfly and smiley face against a twinkling sky](Starlight%20Fireworks%20-%20Android.gif) |
| [Android GIF](Happy%202027%20-%20Gradient%20-%20Android.gif) · [Native GIF](Happy%202027%20-%20Gradient.gif) · [Editable project](Happy%202027%20-%20Gradient.curtain.json) | [Android GIF](Starlight%20Fireworks%20-%20Android.gif) · [Native GIF](Starlight%20Fireworks.gif) · [Editable project](Starlight%20Fireworks.curtain.json) |

## Run locally

1. Select **Code → Download ZIP** on GitHub and extract the entire folder.
2. Open **index.html** in Edge or Chrome. Keep the JavaScript and CSS files alongside it.
3. Choose **New** for a blank animation, or **Open** and select a `.curtain.json` example from the extracted folder.
4. Press **Space** to play or pause. Use **Save** to download an editable copy of your project.

You can also launch the editor from PowerShell in the extracted folder.

```powershell
Start-Process .\index.html
```

The editor needs no installation, server or build step. The optional `.cjs` scripts use Node.js to regenerate the example files.

## Create an animation

- Choose a **20 × 26**, **40 × 26** or **60 × 26** grid. Each cell represents one LED.
- Paint pixels, draw shapes, fill regions or import a still image. Choose fit, crop or stretch and smooth or nearest-pixel scaling.
- Duplicate frames, adjust playback speed and enable onion skinning to see the preceding frame. Use layers to separate backgrounds, lettering and effects.
- Add **Scrolling text** and adjust font, weight, size, spacing, speed and direction. Choose solid colors, gradients or alternating word colors. Click **T** on the layer to edit it.
- Add **Fireworks** and choose up to four colors, burst radius, frequency and placement in front of or behind text. Click **✳** to edit the effect. Snow, blink and explode effects are also available.

## Export to Govee Home

Choose a size next to **Export GIF**. For a 20 × 26 curtain, try **220 × 234** first if the app shows a nearly square crop box.

| Export | When to use it |
| --- | --- |
| Android crop, 220 × 234 | Slightly taller than square. Each LED becomes an 11 × 9 block. |
| Square, 260 × 260 | Square crop box. Each LED becomes a 13 × 10 block. |
| Native grid | One pixel per LED. Available for all three grid sizes. |

Transfer the GIF to your phone, open the curtain's DIY controls in Govee Home and import the GIF. Check the edges in the crop preview before confirming. The Android preset approximates an observed crop box. Actual mapping may vary by app version and curtain model.

GIF supports 256 colors per frame. The editor preserves the composite colors within that limit and asks before reducing colors on frames that exceed it. Keep the project file to preserve layers and settings.

Curtain Studio is an independent project unaffiliated with Govee.
