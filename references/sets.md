# Sets (engine/sets.tsx)

A set is a function `({lt, gt, ...props}) => { bg, layers: [{d, blur?, o?, el}], grade }`. `d` is the depth (1 = where people stand).
Built: `void` (grid stage for cards; hue blue, red, warm, green, violet), `bedroom` (time, lamp, cover, dawn, string lights, blanket colour),
`street` (shop, rainy, wet, dawn), `office` (mode night or day, boss desk), `apartment` (mood dark or warm, clock [h, m], lampOn),
`roof` (sun 0 to 1), `hall` (door open 0 to 1, glow). Props to reuse: DigitalClock, WallClock, Bed, Nightstand, Sofa, Desk, Laptop, Chair, Door.

To make a new place: copy the closest set, keep the recipe: 1 sky or wall gradient (d 0.1 to 0.2), 2 far shapes (windows, skyline, d 0.3 to 0.5),
1 mid dressing (d 0.7), the floor and furniture (d 1), light rays and dust (d 0.9), a blurred foreground of bokeh circles (d 1.5), and a `grade`.
Test a new set with a person standing in it and with a camera zoom of 2.
