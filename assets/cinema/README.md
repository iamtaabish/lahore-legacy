# Opening film photos

Real photographs from Wikimedia Commons, used on the home page opening.
Each `*.webp` has a matching `*-depth.webp` depth map, made from the photo with
Depth Anything V2 (small, ONNX, run offline), then softened. The shader in
`js/cinema/scene.mjs` uses the depth map to give the photo real parallax.

| File | Photo | By | Licence |
|---|---|---|---|
| badshahi-blue-hour | [Blue Hour Reflection of Badshahi Mosque](https://commons.wikimedia.org/wiki/File:Blue_Hour_Reflection_of_Badshahi_Mosque.jpg) | Muhammad Ashar | CC BY-SA 4.0 |
| fort-alamgiri-sunset | [Lahore Fort At Sunset DSC 0086](https://commons.wikimedia.org/wiki/File:Lahore_Fort_At_Sunset_DSC_0086.jpg) | Noor Soban | CC BY-SA 4.0 |
| wazir-khan-dusk | [The last light of day in the courtyard of Wazir Khan Mosque](https://commons.wikimedia.org/wiki/File:The_last_light_of_day_in_the_courtyard_of_Wazir_Khan_Mosque.jpg) | Kaleem Ullah | CC BY-SA 4.0 |
| minar-e-pakistan-evening | [Lovely Evening at Minar-e-Pakistan](https://commons.wikimedia.org/wiki/File:Lovely_Evening_at_Minar-e-Pakistan.jpg) | Waqas Afzal | CC BY-SA 4.0 |
| walled-city-sunrise | [Lahore sunrise seen from Wazir Khan Mosque](https://commons.wikimedia.org/wiki/File:Lahore_sunrise_seen_from_Wazir_Khan_Mosque.jpg) | Ehtasham Khan | CC BY-SA 4.0 |

The photos are resized and re-encoded; otherwise unchanged. The depth maps are
derived works under the same licence.
