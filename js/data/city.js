/* =========================================================================
   LAHORE EXPLORE — THE WIDER CITY
   Modern places, parks & famous spots, food near heritage, personalities,
   graveyards & shrines, and cultural events.
   Checked December 2026. Anything not confirmed by an organiser or venue
   is marked as such — never guess timings, prices or access rules.
   Each place keeps a short `about` (shown first) and a fuller `more`
   (shown only on the "All details" page) to keep some mystery.
   ========================================================================= */

window.LL = window.LL || {};

LL.BRAND = {
  name: "Lahore Explore",
  first: "Lahore",
  second: "Explore",
  ur: "لاہور کی سیر",
  tagline: "Every side of Lahore — history, modern life, parks, people and events.",
  checked: "13 December 2026",
};

/* zones keep routes sensible: walled → mall → gulberg → south; east and north are trips of their own */
LL.ZONES = {
  walled: { en: "Walled City & Fort", ur: "اندرونِ شہر اور قلعہ" },
  mall: { en: "The Mall & central Lahore", ur: "مال روڈ اور وسطی لاہور" },
  gulberg: { en: "Gulberg & around", ur: "گلبرگ اور آس پاس" },
  south: { en: "Johar Town, Model Town & south", ur: "جوہر ٹاؤن، ماڈل ٹاؤن اور جنوبی لاہور" },
  east: { en: "Shalimar, Baghbanpura & Wagah", ur: "شالامار، باغبانپورہ اور واہگہ" },
  north: { en: "Shahdara, across the Ravi", ur: "شاہدرہ، راوی کے پار" },
  out: { en: "Day trip from Lahore", ur: "لاہور سے ایک دن کا سفر" },
};
LL.SITE_ZONE = {
  fort: "walled", walled: "walled", shahdara: "north", british: "mall",
  "shalimar-gardens": "east", "gulabi-bagh": "east", chauburji: "mall",
};

/* ---------------- photos for the new places (Wikimedia Commons) ---------------- */
(function () {
  const g = (name, files) => ({ name, gallery: files.map(([file, caption]) => ({ file, caption })) });
  Object.assign(LL.ASSETS.extras, {
    "alhamra": g("Alhamra Arts Council", [["Alhamra Arts Council.jpg", "Alhamra Arts Council, The Mall"], ["Alhamra Arts Council. Designed by Nayyar Ali Dada.jpg", "Designed by Nayyar Ali Dada"], ["Alhamra Art Centre.JPG", "Alhamra Art Centre"]]),
    "nca": g("National College of Arts", [["National College of Arts, Lahore.jpg", "National College of Arts"], ["National College of Arts front view.jpg", "The front on The Mall"]]),
    "tollinton": g("Tollinton Market", [["Tollinton Market Lahore.jpg", "Tollinton Market"], ["Tollinton Market-Damn Cruze-2018.jpg", "Tollinton Market"]]),
    "javed-manzil": g("Iqbal Museum (Javed Manzil)", [["Javed Manzil.JPG", "Javed Manzil"], ["Javed Manzil Front view.JPG", "Javed Manzil, front"]]),
    "emporium": g("Emporium Mall", [["Emporium Mall.jpg", "Emporium Mall"], ["Emporium Mall 2.jpg", "Emporium Mall"]]),
    "packages-mall": g("Packages Mall", [["Packages Mall, Lahore.jpg", "Packages Mall"], ["Packages Mall, Lahore 2.jpg", "Packages Mall"]]),
    "liberty": g("Liberty Market", [["Liberty Market Building, May 30 2026.jpg", "Liberty Market"]]),
    "gaddafi": g("Gaddafi Stadium", [["Gaddafi Stadium (Lahore).jpg", "Gaddafi Stadium"], ["Gaddafi Stadium at Night.jpg", "Gaddafi Stadium at night"]]),
    "bagh-e-jinnah": g("Bagh-e-Jinnah", [["Bagh-e-Jinnah Lahore Pakistan.jpg", "Bagh-e-Jinnah"]]),
    "jilani-park": g("Race Course (Jilani) Park", [["Jilani Park, Lahore 1.jpg", "Jilani Park"], ["Jilani Park, Lahore 2.jpg", "Jilani Park"]]),
    "jallo": g("Jallo Park", [["Jallo Park.jpg", "Jallo Park"]]),
    "lahore-zoo": g("Lahore Zoo", [["Lahore Zoo1.jpg", "Lahore Zoo"], ["Lahore Zoo (15070956614).jpg", "Lahore Zoo"]]),
    "shah-jamal": g("Shrine of Shah Jamal", [["Shah Jamal Shrine.JPG", "Shrine of Shah Jamal"], ["Shah Jamal Shrine 1.JPG", "Shrine of Shah Jamal"]]),
    "mian-mir": g("Shrine of Mian Mir", [["Mian Mir Grave.jpg", "Grave of Hazrat Mian Mir"]]),
    "anarkali": g("Anarkali Bazaar", [["Inside view of anarkali bazar.jpg", "Inside Anarkali Bazaar"]]),
    "bibi-pak-daman": g("Bibi Pak Daman", [["B Bi Pak Daman June5 2004 (6).jpg", "Bibi Pak Daman"]]),
    "changa-manga": g("Changa Manga Forest", [["Changa Manga Forest.jpg", "Changa Manga Forest"]]),
    "gora-kabristan": g("Gora Kabristan", [["Gora Qabristan Lahore.jpg", "Gora Kabristan, Jail Road"]]),
    "expo-centre": g("Expo Centre Lahore", [["Lahore Expo Centre.jpg", "Expo Centre Lahore"]]),
    "canal": g("Lahore Canal", [["LahoreCanalPunjabUniversity.jpg", "The canal by Punjab University"]]),
    "mm-alam": g("MM Alam Road", [["MM Alam Road 4.jpg", "MM Alam Road"]]),
    "wagah": g("Wagah Border Ceremony", [["Wagah border ceremony2.jpg", "The flag ceremony at Wagah"]]),
    "fort-road": g("Fort Road Food Street", [["Food Street Lahore.jpg", "Fort Road Food Street"], ["Night View of Badshahi Mosque from Lahore Fort Food Street.jpg", "The mosque from Food Street at night"]]),
    "p-iqbal": g("Allama Muhammad Iqbal", [["Muhammad Iqbal in 1931.jpg", "Allama Iqbal in 1931"]]),
    "p-shah-hussain": g("Shah Hussain", [["Painting of the Punjabi Sufi saint Shah Hussain Qalandar, ca.1770.jpg", "Shah Hussain, painting c. 1770"]]),
    "p-mian-mir": g("Hazrat Mian Mir", [["Painting of the Sufi saint Mian Mir, commissioned by Dara Shikoh, ca.1635 (detail).jpg", "Mian Mir, painting c. 1635"]]),
    "p-ranjit-singh": g("Maharaja Ranjit Singh", [["Maharaj Ranjit Singh.jpg", "Maharaja Ranjit Singh"]]),
    "p-ganga-ram": g("Sir Ganga Ram", [["Sir Ganga Ram.jpg", "Sir Ganga Ram"]]),
    "p-faiz": g("Faiz Ahmed Faiz", [["Faiz Ahmed Faiz (cropped).jpg", "Faiz Ahmed Faiz"]]),
    "p-manto": g("Saadat Hasan Manto", [["Saadat Hasan Manto.jpg", "Saadat Hasan Manto"]]),
    "p-noor-jehan": g("Noor Jehan", [["Humjoli 1946.jpg", "Noor Jehan in Humjoli (1946)"]]),
    "p-bhagat-singh": g("Bhagat Singh", [["Lahore conspiracy case poster 9th Oct 193o jindal sunam 12x9 copy (cropped).jpg", "Bhagat Singh"]]),
    "p-bapsi-sidhwa": g("Bapsi Sidhwa", [["Bapsi sidhwa 2008.jpg", "Bapsi Sidhwa, 2008"]]),
    "p-wasim-akram": g("Wasim Akram", [["Wasim-akram-gesf-2018-7878.jpg", "Wasim Akram, 2018"]]),
  });
  LL.ASSETS.extras["tollinton"].gallery.unshift({ file: "Tollington market, Mall Road, Lahore, Pakistan.jpg", caption: "Tollinton Market, The Mall" });
  LL.ASSETS.extras["jilani-park"].gallery.unshift({ file: "Jilani Park (Race Course Park) Lahore - panoramio.jpg", caption: "Jilani Park" });
  LL.ASSETS.extras["packages-mall"].gallery.unshift({ file: "Packages Mall, Lahore 4.jpg", caption: "Packages Mall" });
  LL.ASSETS.extras["gaddafi"].gallery.push({ file: "Gaddafi Stadium during PSL 2026.jpg", caption: "Gaddafi Stadium during PSL 2026" });
  LL.ASSETS.extras["jallo"].gallery.push({ file: "Botanical Garden Jallo, Lahore 24.jpg", caption: "Botanical Garden, Jallo" });
  LL.ASSETS.extras["lahore-zoo"].gallery.push({ file: "Entrance lahore zoo.jpeg", caption: "Entrance to Lahore Zoo" });
  LL.ASSETS.extras["madho-lal-hussain"] = { name: "Shrine of Madho Lal Hussain", gallery: [{ file: "Painting of the Punjabi Sufi saint Shah Hussain Qalandar, ca.1770.jpg", caption: "Shah Hussain, painting c. 1770" }] };

  /* at least three real photos for every place and person (Wikimedia Commons).
     add() skips files a gallery already has; first:true puts a photo in front. */
  const A = LL.ASSETS;
  function add(key, files, opt = {}) {
    const box = A.locations[key] || A.extras[key] || (A.extras[key] = { name: opt.name || key, gallery: [] });
    box.gallery = box.gallery || [];
    const have = new Set(box.gallery.map((x) => x.file));
    const fresh = files.filter(([f]) => !have.has(f)).map(([file, caption]) => ({ file, caption }));
    if (opt.first) box.gallery.unshift(...fresh); else box.gallery.push(...fresh);
  }
  /* historical sites with fewer than three */
  add("hazuri-bagh", [["Hazuri Bagh Baradari Lahore.jpg", "The marble baradari"], ["The Hazuri Bagh - Baradari 01.jpg", "Ranjit Singh's baradari"], ["Hazuri Bagh Lahore 1847.jpg", "Hazuri Bagh in 1847, lithograph"], ["Bara Dari South facing side of the 12 Door Building July 1 2005.jpg", "The baradari, south side"]]);
  add("delhi-gate", [["Delhi Gate Lahore Walled City.jpg", "Delhi Gate"], ["Delhi Gate, Lahore.jpg", "Delhi Gate"], ["Delhi Gate - Lahore - Pakistan.jpg", "Delhi Gate from the street"], ["Delhi darwaza lahore.jpg", "Delhi Darwaza"]]);
  add("sunehri-masjid", [["Sunehri Masjid (The Golden Mosque).jpg", "The Golden Mosque"], ["00-Sunheri Masjid LAhore- By @ibneazhar (4).jpg", "Sunehri Masjid"], ["Sunehri Mosque Domes.jpg", "The gilded domes"]]);
  add("nur-jahan-tomb", [["Tomb of Noor Jahan at Shahdara.jpg", "Tomb of Nur Jahan, Shahdara"], ["Tomb of Nur Jahan 1.jpg", "Tomb of Nur Jahan"], ["-Pakistan- Tomb of Queen Noor Jahan,Shahdara, Near Lahore-By @ibneazhar Sep 2016 (25).jpg", "Inside the tomb"]]);
  add("gcu", [["Government College University, Lahore - Clock tower and main building.jpg", "Clock tower and main building"], ["Government College University, Lahore - Tower1.jpg", "The GCU tower"], ["View of Bukhari Auditorium - Government College University, Lahore.jpg", "Bukhari Auditorium"]]);
  add("gulabi-bagh", [["Gulabi Bagh (view from the Front).JPG", "Gulabi Bagh gateway"], ["Behind view of the Gulabi Bagh (Dai Anga's Tomb).JPG", "Behind the gateway: Dai Anga's tomb"], ["The Tomb Of Dai Anga.JPG", "Tomb of Dai Anga"]]);
  add("shah-jamal", [["Shah Jamal Mosque.JPG", "The mosque at the shrine"], ["Shah Jamal Grave.JPG", "Grave of Shah Jamal"]]);
  /* places */
  add("nca", [["The National College of Arts birdhouse in Istanbul Square, Lahore.jpg", "A birdhouse made by NCA students"]]);
  add("javed-manzil", [["Allama Iqbal's residence.JPG", "Allama Iqbal's residence"], ["Arch of Javed Manzil.JPG", "An arch at Javed Manzil"]]);
  add("liberty", [["Liberty Roundabout Fountain Lahore.jpg", "The Liberty roundabout fountain"], ["Liberty Chowk, Lahore, Time lapse.jpg", "Liberty Chowk at night"], ["Liberty Chowk, Lahore.JPG", "Liberty Chowk"]]);
  add("mm-alam", [["MM Alam Road 1.jpg", "MM Alam Road at night"], ["Traffic jam at MM Alam Road.jpg", "Evening traffic on MM Alam Road"], ["Freddy's Cafe on M.M Alam road Lahore.jpg", "A café on MM Alam Road"]]);
  add("anarkali", [["Street view anarkali lahore.jpg", "Anarkali at night"], ["Main gate of anar kali.jpg", "The gate of Anarkali Bazaar"], ["Anarkali Bazar, Lahore.jpg", "An old church in Anarkali Bazaar"], ["By @ibneAzhar-Mauoselum of Qutubud Din Aibak-Anarkali Bazar-Lahore-Pakistan (12).JPG", "Qutb-ud-din Aibak's tomb, in Anarkali"]]);
  add("emporium", [["Food Court, Emporium Mall.jpg", "The food court"], ["View of pedestrian walkway in Emporium Mall.jpg", "Inside Emporium Mall"]]);
  add("expo-centre", [["Expo Center Lahore.JPG", "Expo Centre Lahore"]]);
  add("bagh-e-jinnah", [["Quaid-e-Azam Library in Jinnah Garden.jpg", "Quaid-e-Azam Library in the garden"], ["Ali Imran-Tennis Courts in Lawrence Gardens (Bagh-e-Jinnah) June 4 2004.jpg", "Tennis courts in the gardens"], ["Terminalia arjuna - Bagh-e-Jinnah.jpg", "An old arjun tree"]]);
  add("safari-zoo", [["Lahore safari park.jpg", "Lahore Safari Zoo"]], { name: "Lahore Safari Zoo" });
  add("jallo", [["Botanical Garden Jallo, Lahore 27.jpg", "Botanical Garden, Jallo"], ["Butterfly House, Botanical Garden Jallo, Lahore 19.jpg", "The Butterfly House"]]);
  add("wagah", [["International border at Wagah - evening flag lowering ceremony.jpg", "The evening flag-lowering"], ["Taking down the flags, Wagah Border.jpg", "Taking down the flags"], ["A rsoud Flag ceremony at Wahga Border Lahore2.jpg", "Crowds at the ceremony"]]);
  add("canal", [["Canal Road, Lahore - panoramio.jpg", "Canal Road"], ["In March 2015 the Spring start. Canal get decorated. it feels amazing. Canal Bridge Jail Road, Lahore.JPG", "The canal decorated for spring"], ["Auto-rickshaw on Canal Bank Road Lahore 2009-06.jpg", "A rickshaw on Canal Bank Road"]]);
  add("bahria-eiffel", [["Eiffel Tower replica in Bahria Town.jpg", "The Eiffel Tower replica"], ["Eiffel Tower Bahria Town Lahore.jpg", "Eiffel Tower, Bahria Town"], ["Eiffel tower replica Lahore, Pakistan.jpg", "The replica by day"], ["View from top of Eiffel Tower, Bahria Town, Lahore.jpg", "The view from the top"]], { name: "Eiffel Tower replica, Bahria Town" });
  add("changa-manga", [["Main Entrance Gate Forest Park Changa Manga - panoramio.jpg", "The forest park gate"], ["Lake and hanging bridge at Forest Park Changa Manga - panoramio.jpg", "Lake and hanging bridge"], ["Tram Forest Park Changa Manga - panoramio.jpg", "The forest train"]]);
  add("miani-sahib", [["Sa'adat Hasan Manto (8325397649).jpg", "Manto's grave at Miani Sahib"]], { name: "Miani Sahib Graveyard" });
  add("model-town-graveyard", [["Faiz Ahmed Faiz grave.jpg", "Faiz Ahmed Faiz's grave"]], { name: "Model Town Graveyard" });
  add("mian-mir", [["Shrine of Sufi Mian Mir, Lahore.jpg", "Shrine of Mian Mir"], ["Pigeons in Shrine of Mian Mir, Lahaore.jpg", "Pigeons in the courtyard"], ["Mian-mir-tomb-ceiling.JPG", "The tomb's ceiling"]], { first: true });
  add("madho-lal-hussain", [["Shrine of Hazrat Maddho Lal Hussain.jpg", "Shrine of Madho Lal Hussain"], ["The shrine of Hazrat Maddho Lal Hussain, Lahore.JPG", "The shrine, Baghbanpura"], ["The graves of Maddho Lal and Shah Hussein, Lahore.JPG", "The graves of Madho Lal and Shah Hussain"], ["Interior of the Maddho Lal Hussein shrine.JPG", "Inside the shrine"], ["Shrine of Hazrat Maddho Lal Hussain 1.jpg", "The shrine, Baghbanpura"]], { first: true });
  add("bibi-pak-daman", [["Shrine of Bibi Pak Daman Front View..jpg", "The shrine, front"], ["Shrine of Bibi Pak Daman Front Door View.jpg", "The shrine door"], ["Bibi-Pak-Daman Way-Back.jpg", "The bazaar lane to the shrine"]]);
  add("gora-kabristan", [["Gora kabristan lahore headstone sutherland bamba 1957.jpg", "Headstone of Princess Bamba Sutherland"], ["Grave of princess bamba Southerland.jpg", "Princess Bamba's grave"], ["Graves dated back from August 1935 and before.jpg", "Graves from the 1930s and earlier"]]);
  add("safari-zoo", [["Wild-safari-lahore-12.jpg", "Lahore Safari Zoo"]]);
  /* restaurants and events: their own photos where real ones exist */
  add("f-haveli", [["Badshahi mosque lahore.png", "Badshahi Mosque from Haveli's rooftop"], ["Night view of Badshahi mosque.jpg", "The mosque at night from the Fort Road rooftops"]], { name: "Haveli Restaurant" });
  add("f-coocos", [["Coco's den @ Food street @ Walled City @ Lahore (15286370937).jpg", "Cooco's Den on Fort Road"], ["Food Street Lahore.jpg", "Fort Road Food Street"]], { name: "Cooco's Den" });
  add("f-phajja", [["Paya Curry.JPG", "Paye, the Lahori breakfast Phajja is known for"], ["Siri Paye .JPG", "Siri paye"]], { name: "Phajja Siri Paye" });
  add("f-gawalmandi", [["Beef Nihari.JPG", "Nihari, a Lahori breakfast"], ["Lahori Biryani, Folk Cuisine of Pakistan.jpg", "Lahori biryani"]], { name: "Gawalmandi" });
  add("f-lakshmi", [["Lakshmi Building, Lakshmi Chowk, Lahore.JPG", "Lakshmi Building, Lakshmi Chowk"], ["Lakshmi Building, Lakshmi Chowk.JPG", "Lakshmi Chowk"]], { name: "Lakshmi Chowk" });
  add("f-tea-house", [["Nila Gumbad Lahore cropped.jpg", "Neela Gumbad, next to Pak Tea House"]], { name: "Neela Gumbad" });
  add("ev-basant", [["Child flying kite at Shahi Qila - Flickr.jpg", "Flying a kite at Lahore Fort on Basant"]], { name: "Basant" });
  add("ev-llf", [["Lahore literary festival 2026.jpg", "Lahore Literary Festival 2026"], ["Alhamra Arts Council.jpg", "Alhamra Arts Council"]], { name: "Lahore Literary Festival" });
  /* people: portraits first, then the places tied to them */
  add("p-iqbal", [["Iqbal and son Javid in 1930.jpg", "With his son Javid, 1930"], ["Tomb of Allama Iqbal next to Badshahi Mosque main entrance.jpg", "His tomb beside Badshahi Mosque"], ["AllamaIqbal Tomb Night.jpg", "Iqbal's tomb at night"]]);
  add("p-shah-hussain", [["Miniature painting of Sufi saint, Madho Lal Hussain.jpg", "Miniature of Shah Hussain"], ["Shrine of Hazrat Maddho Lal Hussain.jpg", "His shrine in Baghbanpura"], ["The graves of Maddho Lal and Shah Hussein, Lahore.JPG", "His grave beside Madho Lal"]]);
  add("p-mian-mir", [["Shrine of Sufi Mian Mir, Lahore.jpg", "His shrine in Lahore"], ["Mian Mir Grave.jpg", "His grave"], ["Pigeons in Shrine of Mian Mir, Lahaore.jpg", "The shrine courtyard"]]);
  add("p-ranjit-singh", [["Portrait of Maharaja Ranjit Singh (nimbate), by Kehar Singh, ca.1849.jpg", "Portrait by Kehar Singh, c. 1849"], ["Oval-shaped tondo portrait painting of Maharaja Ranjit Singh, Lucknow, Awadh, ca.1810–20 (cropped).jpg", "An early portrait, c. 1810–20"], ["Tomb (Marri) of Ranjit Singh, Lahore. 02.jpg", "His samadhi in Lahore"]]);
  add("p-ganga-ram", [["Sir Ganga Ram Samadhi 18.jpg", "His samadhi in Lahore"], ["GPO Mall Road Lahore.jpg", "The GPO on The Mall, one of his buildings"]]);
  add("p-faiz", [["Faiz, London 1983.jpg", "Faiz in London, 1983"], ["Pakistan monument faiz ahmed faiz statue.jpg", "A figure of Faiz at the Pakistan Monument Museum"], ["Faiz Ahmed Faiz grave.jpg", "His grave in Model Town, Lahore"]]);
  add("p-manto", [["Sa'adat Hasan Manto (8325397649).jpg", "His gravestone at Miani Sahib"], ["Kisan Kanya 1937.jpg", "Kisan Kanya (1937), a film he wrote"]]);
  add("p-noor-jehan", [["Noor Jehan in Zeenat.jpg", "In Zeenat (1945)"], ["Noor Jehan's gravestone.jpg", "Her grave in Lahore"]]);
  add("p-bhagat-singh", [["Bhagat Singh 1929.jpg", "Bhagat Singh in 1929"]], { first: true });
  add("p-bhagat-singh", [["Bhagat Singh prison photo.jpg", "In prison, late 1920s"]]);
  add("p-wasim-akram", [["Wasim Akram.jpg", "Wasim Akram, 2007"], ["Wasim Akram 1.jpg", "Wasim Akram"], ["Wasim Akram 2.jpg", "Wasim Akram"]]);
})();

/* ---------------- places beyond the 24 heritage sites ----------------
   kind: modern | park | rest (graveyards & shrines)
   photo: key in LL.ASSETS.extras or an existing site id (optional)
   entry: "free" | "paid" | "varies" | "unknown" — drives the budget filter
   fee:   what we know, in words                                         */
LL.PLACES = [
  /* ===== MODERN LAHORE ===== */
  {
    id: "alhamra", kind: "modern", cat: "Arts centre", zone: "mall", photo: "alhamra",
    name: { en: "Alhamra Arts Council", ur: "الحمرا آرٹس کونسل" },
    about: "The city's stage. Theatre, music, exhibitions and festivals, in a red-brick complex on The Mall.",
    hint: "Walk the corridors between shows — the walls change every few weeks.",
    more: "Alhamra on The Mall is Lahore's main public arts centre, run by the Lahore Arts Council. Its red-brick halls, designed by the architect Nayyar Ali Dada, host theatre, classical and folk music, art exhibitions and the city's big festivals, including the Faiz Festival. Exhibitions in the galleries are often free; plays and concerts are usually ticketed.",
    hours: "Changes by event — check Alhamra's official pages", entry: "varies", fee: "Exhibitions often free · shows ticketed",
    best: "Evenings, when a show is on", tips: ["Follow Alhamra's official social pages for the monthly programme.", "Pair it with the Lahore Museum and NCA — all on The Mall."],
    q: "Alhamra Arts Council, The Mall, Lahore", tags: ["culture", "events"],
  },
  {
    id: "nca", kind: "modern", cat: "Art school & gallery", zone: "mall", photo: "nca",
    name: { en: "National College of Arts", ur: "نیشنل کالج آف آرٹس" },
    about: "Pakistan's oldest art school, founded in 1875 as the Mayo School of Arts. Its galleries host student and visiting shows.",
    hint: "Its first principal was the father of a very famous writer. Find out who.",
    more: "Founded in 1875 as the Mayo School of Industrial Arts, with John Lockwood Kipling — father of Rudyard Kipling — as its first principal, the NCA sits next to the Lahore Museum on The Mall. Today it trains artists, architects and designers, and its Zahoor ul Akhlaq Gallery holds public exhibitions. The degree show at the end of the academic year is one of Lahore's best free art events.",
    hours: "Gallery open during exhibitions — confirm before you go", entry: "free", fee: "Exhibitions usually free",
    best: "During the annual degree show", tips: ["Campus access is controlled — go for a listed exhibition.", "The Lahore Museum and Zamzama gun are next door."],
    q: "National College of Arts, The Mall, Lahore", tags: ["culture", "art"],
  },
  {
    id: "tollinton", kind: "modern", cat: "City museum", zone: "mall", photo: "tollinton",
    name: { en: "Tollinton Market", ur: "ٹولنٹن مارکیٹ" },
    about: "A Victorian exhibition hall from 1864 that became a market, then a museum of the city itself.",
    hint: "It was built for a single exhibition. It outlived the empire that built it.",
    more: "Tollinton Market was built in 1864 as a hall for the Punjab Exhibition. For over a century it was a market, then it was restored and reopened as the Lahore City Heritage Museum, with photographs and objects that tell the story of the city. It sits on The Mall, a short walk from the Lahore Museum.",
    hours: "Confirm locally", entry: "unknown", fee: "Not confirmed",
    best: "Combine with a Mall Road walk", tips: ["Start at Tollinton, then walk to the Lahore Museum and NCA."],
    q: "Tollinton Market, The Mall, Lahore", tags: ["culture", "history"],
  },
  {
    id: "javed-manzil", kind: "modern", cat: "Museum", zone: "mall", photo: "javed-manzil",
    name: { en: "Iqbal Museum (Javed Manzil)", ur: "اقبال میوزیم (جاوید منزل)" },
    about: "The house where Allama Iqbal spent his last years. His rooms, books and belongings are kept as he left them.",
    hint: "He named the house after his son. He died here in 1938.",
    more: "Allama Muhammad Iqbal moved into Javed Manzil in 1935 and died here on 21 April 1938. The house, named after his son Javed Iqbal, was turned into the Allama Iqbal Museum. It keeps his personal belongings, manuscripts, letters and photographs. It is on Allama Iqbal Road, close to the railway station.",
    hours: "Confirm locally", entry: "unknown", fee: "Not confirmed",
    best: "Before visiting Iqbal's tomb at Hazuri Bagh", tips: ["Pair with Iqbal's tomb at Hazuri Bagh for an Iqbal day."],
    q: "Allama Iqbal Museum Javed Manzil, Lahore", tags: ["culture", "people"],
  },
  {
    id: "liberty", kind: "modern", cat: "Market & food", zone: "gulberg", photo: "liberty",
    name: { en: "Liberty Market", ur: "لبرٹی مارکیٹ" },
    about: "Gulberg's busiest market — clothes, shoes, jewellery, and a roundabout full of food stalls at night.",
    hint: "Come hungry after dark. The roundabout tells you what to eat.",
    more: "Liberty Market in Gulberg III is one of Lahore's best-known shopping areas: fabric, ready-to-wear, shoes, bangles and jewellery, with food stalls and restaurants around the roundabout. It is liveliest in the evening, especially before Eid and weddings.",
    hours: "Late morning to late night (shops vary)", entry: "free", fee: "Free to walk around",
    best: "Evenings", tips: ["Weekends and pre-Eid nights are very crowded.", "Parking is hard — use a ride-hailing app."],
    q: "Liberty Market, Gulberg III, Lahore", tags: ["shopping", "food"],
  },
  {
    id: "mm-alam", kind: "modern", cat: "Cafés & dining", zone: "gulberg", photo: "mm-alam",
    name: { en: "MM Alam Road", ur: "ایم ایم عالم روڈ" },
    about: "Lahore's restaurant row in Gulberg — cafés, dessert bars and fine dining side by side.",
    hint: "Named after a fighter pilot. Now it fights over the best brunch.",
    more: "MM Alam Road in Gulberg III is lined with restaurants, cafés, bakeries and dessert places, and is where many new food brands in Lahore open first. It is named after Air Commodore Muhammad Mahmood Alam, a Pakistan Air Force pilot. It gets busiest late in the evening.",
    hours: "Most places noon to past midnight", entry: "free", fee: "Restaurant prices coming soon",
    best: "Late evening", tips: ["Weekend nights need a reservation at popular places."],
    q: "MM Alam Road, Gulberg, Lahore", tags: ["food", "nightlife"],
  },
  {
    id: "anarkali", kind: "modern", cat: "Old bazaar", zone: "mall", photo: "anarkali",
    name: { en: "Anarkali Bazaar", ur: "انارکلی بازار" },
    about: "One of the oldest surviving bazaars in South Asia, named after the legend of Anarkali.",
    hint: "Old Anarkali feeds you. New Anarkali dresses you.",
    more: "Anarkali Bazaar runs off The Mall near the Lahore Museum. New Anarkali is packed with clothing, fabric, shoes and handicrafts; Old Anarkali has a food street with traditional Lahori dishes. The name comes from the legend of Anarkali — whose tomb, nearby, is in the old Punjab Secretariat.",
    hours: "Late morning to night (shops vary)", entry: "free", fee: "Free to walk around",
    best: "Late afternoon into evening", tips: ["Keep valuables close in the crowds.", "Bargaining is normal for small stalls."],
    q: "Anarkali Bazaar, Lahore", tags: ["shopping", "food", "history"],
  },
  {
    id: "packages-mall", kind: "modern", cat: "Mall & cinema", zone: "south", photo: "packages-mall",
    name: { en: "Packages Mall", ur: "پیکجز مال" },
    about: "A big modern mall on Walton Road with 200+ brands, a cinema, a food court and a hypermarket.",
    hint: "A whole afternoon can disappear here. Bring the family.",
    more: "Packages Mall on Walton Road has over 200 brands, a multiplex cinema (Cinepax), a large food court, a play area for children and a Hyperstar supermarket. It is one of the easiest air-conditioned family outings in Lahore.",
    hours: "Morning to late night", entry: "free", fee: "Free entry · cinema tickets extra",
    best: "Weekday afternoons are quieter", tips: ["Cinema times change weekly — check the cinema's own app."],
    q: "Packages Mall, Walton Road, Lahore", tags: ["shopping", "family", "cinema"],
  },
  {
    id: "emporium", kind: "modern", cat: "Mall & cinema", zone: "south", photo: "emporium",
    name: { en: "Emporium Mall", ur: "ایمپوریم مال" },
    about: "One of Pakistan's largest malls, in Johar Town, with shopping, a cinema and family entertainment.",
    hint: "It is big enough to get lost in. Use the cinema as your landmark.",
    more: "Emporium Mall in Johar Town is one of the largest shopping centres in Pakistan, with local and international brands, a food court, family entertainment and the Universal cinema. It is a popular outing on hot afternoons and weekend evenings.",
    hours: "Morning to late night", entry: "free", fee: "Free entry · cinema and rides extra",
    best: "Weekday evenings", tips: ["The Expo Centre (book fair, exhibitions) is close by."],
    q: "Emporium Mall, Johar Town, Lahore", tags: ["shopping", "family", "cinema"],
  },
  {
    id: "gaddafi", kind: "modern", cat: "Cricket stadium", zone: "gulberg", photo: "gaddafi",
    name: { en: "Gaddafi Stadium", ur: "قذافی اسٹیڈیم" },
    about: "Lahore's cricket home. On match nights during the PSL, the whole city seems to be here.",
    hint: "You don't watch a Lahore Qalandars night. You survive it.",
    more: "Gaddafi Stadium in Gulberg is Lahore's main international cricket ground and home of the Lahore Qalandars in the Pakistan Super League. It hosts international matches and PSL games; tickets are sold only through official channels for each series.",
    hours: "Match days only", entry: "paid", fee: "Match tickets via official sellers only",
    best: "A PSL night match", tips: ["Arrive early — security checks take time.", "Buy only from the official ticket partner."],
    q: "Gaddafi Stadium, Lahore", tags: ["sports", "events"],
  },
  {
    id: "expo-centre", kind: "modern", cat: "Exhibition venue", zone: "south", photo: "expo-centre",
    name: { en: "Expo Centre Lahore", ur: "ایکسپو سینٹر لاہور" },
    about: "The city's biggest exhibition halls — the Lahore International Book Fair is held here.",
    hint: "In January, the whole city seems to come here for books.",
    more: "Expo Centre Lahore in Johar Town hosts trade shows, consumer fairs and the annual Lahore International Book Fair. Events change every week, from furniture and textiles to books and food festivals. Entry rules and fees depend on each organiser.",
    hours: "Event days only", entry: "varies", fee: "Depends on the event",
    best: "During the book fair (January)", tips: ["Check the event's organiser for entry rules — some trade shows are for business visitors only."],
    q: "Expo Centre, Johar Town, Lahore", tags: ["events", "books"],
  },
  {
    id: "pak-tea-house", kind: "modern", cat: "Literary café", zone: "mall",
    name: { en: "Pak Tea House", ur: "پاک ٹی ہاؤس" },
    about: "The tea house where Lahore's writers argued about poetry and politics for decades.",
    hint: "Faiz, Manto and Intizar Husain were once regulars. The chairs remember.",
    more: "Pak Tea House on The Mall, near Neela Gumbad, was the meeting place of Lahore's writers and poets from the 1940s onwards — names linked to it include Faiz Ahmed Faiz, Saadat Hasan Manto and Intizar Husain. It closed in 2000 and was restored and reopened in 2013. It is still a simple café with tea and snacks.",
    hours: "Confirm locally", entry: "free", fee: "Menu prices coming soon",
    best: "Afternoon tea after Anarkali", tips: ["Pair with Anarkali Bazaar and GCU."],
    q: "Pak Tea House, The Mall, Lahore", tags: ["food", "culture", "people"],
  },

  /* ===== PARKS & FAMOUS SPOTS ===== */
  {
    id: "bagh-e-jinnah", kind: "park", cat: "Botanical garden", zone: "mall", photo: "bagh-e-jinnah",
    name: { en: "Bagh-e-Jinnah", ur: "باغِ جناح" },
    about: "The old Lawrence Gardens: huge trees, a botanical collection and a library inside a Victorian hall.",
    hint: "There is a library hiding in the middle of the garden.",
    more: "Laid out in the 1860s as Lawrence Gardens and renamed Bagh-e-Jinnah, this is Lahore's great Victorian garden, with old trees, a botanical collection, a cricket ground and the Quaid-e-Azam Library, housed in the former Lawrence and Montgomery Halls. Early mornings are full of walkers and joggers.",
    hours: "Early morning to evening — confirm current timings", entry: "free", fee: "Free",
    best: "Early morning walk", tips: ["Visit the Quaid-e-Azam Library inside.", "Lahore Zoo is across the road."],
    q: "Bagh-e-Jinnah, Lahore", tags: ["parks", "family", "history"], link: "quaid-library",
  },
  {
    id: "jilani-park", kind: "park", cat: "City park", zone: "mall", photo: "jilani-park",
    name: { en: "Race Course Park (Jilani Park)", ur: "ریس کورس پارک (جیلانی پارک)" },
    about: "A huge green park on Jail Road, famous for its spring flower shows and evening walks.",
    hint: "Come in spring. The flowers have their own festival.",
    more: "Race Course Park, officially Jilani Park, on Jail Road was once Lahore's race course. It is now a large public park with lawns, walking tracks, a lake area and children's rides, and it hosts the spring flower and horticulture shows.",
    hours: "Morning to night — confirm current timings", entry: "unknown", fee: "Entry fee not confirmed",
    best: "Spring (Feb–Mar) and evenings", tips: ["Weekend evenings are busy with families."],
    q: "Race Course Park, Jail Road, Lahore", tags: ["parks", "family"],
  },
  {
    id: "lahore-zoo", kind: "park", cat: "Zoo", zone: "mall", photo: "lahore-zoo",
    name: { en: "Lahore Zoo", ur: "لاہور چڑیا گھر" },
    about: "One of the oldest zoos in South Asia, opened in 1872 on The Mall.",
    hint: "It has been around longer than most of The Mall's buildings.",
    more: "Lahore Zoo opened in 1872 and is one of the oldest zoos in South Asia. It sits on The Mall opposite Bagh-e-Jinnah. In 2025 the entry ticket was reported at Rs 100; reports in early 2026 said evening opening was planned. Ticket prices have changed several times, so confirm at the gate.",
    hours: "Daytime; evening opening announced in 2026 — confirm", entry: "paid", fee: "Around Rs 100 (2025 report) — confirm",
    best: "Winter mornings", tips: ["Combine with Bagh-e-Jinnah across the road."],
    q: "Lahore Zoo, Shahrah-e-Quaid-e-Azam, Lahore", tags: ["parks", "family", "kids"],
  },
  {
    id: "safari-zoo", kind: "park", cat: "Safari park", zone: "south", photo: "safari-zoo",
    name: { en: "Lahore Safari Zoo", ur: "لاہور سفاری زو" },
    about: "A large safari park on Raiwind Road, upgraded and reopened in 2024 with new attractions.",
    hint: "Here, you are the one inside the cage — the bus.",
    more: "Lahore Safari Zoo, on Raiwind Road in the south of the city, is a large wildlife park where visitors see lions and other animals from safari vehicles. It was upgraded and reopened in 2024. Entry and each ride are charged separately; prices have changed since the upgrade, so check before going.",
    hours: "Daytime — confirm", entry: "paid", fee: "Entry + rides charged separately — confirm",
    best: "Winter mornings", tips: ["It is far from the centre — plan a half day."],
    q: "Lahore Safari Zoo, Raiwind Road, Lahore", tags: ["parks", "family", "kids"],
  },
  {
    id: "jallo", kind: "park", cat: "Wildlife park", zone: "east", photo: "jallo",
    name: { en: "Jallo Park", ur: "جلو پارک" },
    about: "A green escape east of the city with forest walks, a wildlife park and picnic lawns.",
    hint: "The best picnic in Lahore is on the road to Wagah.",
    more: "Jallo Botanical Garden and Wildlife Park lies east of Lahore near the road to Wagah. It has wooded areas, lawns, a wildlife section and family attractions, and is a popular weekend picnic spot. Listings give a small entry fee for adults; some attractions are charged separately.",
    hours: "Daytime — confirm", entry: "paid", fee: "Small entry fee (listings say about Rs 50) — confirm",
    best: "Winter weekends", tips: ["Pair with the Wagah flag ceremony in the afternoon."],
    q: "Jallo Park, Lahore", tags: ["parks", "family", "kids"],
  },
  {
    id: "wagah", kind: "park", cat: "Famous spot", zone: "east", photo: "wagah",
    name: { en: "Wagah Border Ceremony", ur: "واہگہ بارڈر پریڈ" },
    about: "Every evening before sunset, soldiers of two countries lower their flags in a loud, stamping ceremony.",
    hint: "Watch the boots. Then watch the crowd on the other side.",
    more: "At the Wagah–Attari border, about 30 km east of central Lahore, Pakistani Rangers and India's Border Security Force perform a joint flag-lowering ceremony every evening before sunset, with high kicks, stamping and a crowd cheering on both sides. Bring an original ID; arrive at least an hour before sunset.",
    hours: "Daily, before sunset", entry: "free", fee: "Free",
    best: "Any evening — arrive early", tips: ["Bring your CNIC or passport.", "Bags may not be allowed — travel light."],
    q: "Wagah Border, Lahore", tags: ["spots", "history"],
  },
  {
    id: "canal", kind: "park", cat: "Famous spot", zone: "gulberg", photo: "canal",
    name: { en: "Lahore Canal", ur: "لاہور نہر" },
    about: "The green ribbon through the city — a tree-lined drive that lights up on national days.",
    hint: "On 14 August, the floats on the water tell a story. Each year a new one.",
    more: "The Lahore Branch Canal runs for kilometres through the city, lined with trees and walking paths. On national days, especially Independence Day (14 August), it is decorated with lights and floating displays. In summer, young Lahoris swim in it — not recommended for visitors.",
    hours: "Always open", entry: "free", fee: "Free",
    best: "Evening drive on 14 August", tips: ["Swimming is not safe for visitors."],
    q: "Canal Road, Lahore", tags: ["spots"],
  },
  {
    id: "bahria-eiffel", kind: "park", cat: "Famous spot", zone: "south", photo: "bahria-eiffel",
    name: { en: "Eiffel Tower replica, Bahria Town", ur: "ایفل ٹاور، بحریہ ٹاؤن" },
    about: "Yes, Lahore has an Eiffel Tower. It's a favourite evening photo stop in Bahria Town.",
    hint: "Paris, about 6,000 km closer.",
    more: "Bahria Town on the south-western edge of Lahore has a scaled-down replica of the Eiffel Tower set among fountains and lawns. It is lit up at night and is a popular family photo spot.",
    hours: "Evenings are best — confirm access", entry: "unknown", fee: "Not confirmed",
    best: "After sunset", tips: ["It is far from the old city — about an hour by car in traffic."],
    q: "Eiffel Tower, Bahria Town, Lahore", tags: ["spots", "family"],
  },
  {
    id: "changa-manga", kind: "park", cat: "Forest · day trip", zone: "out", photo: "changa-manga",
    name: { en: "Changa Manga Forest", ur: "چھانگا مانگا جنگل" },
    about: "One of the oldest planted forests in the world, a drive south-west of Lahore, with a little forest train.",
    hint: "Every tree here was planted by hand — in the 1860s.",
    more: "Changa Manga, in Kasur District south-west of Lahore, was planted in the 1860s to supply fuel wood for the railways and is one of the oldest man-made forests in the world. It has a lake, picnic areas and a small forest train. Plan a half day or a full day trip.",
    hours: "Daytime — confirm", entry: "paid", fee: "Entry and train charged — confirm",
    best: "Winter (Nov–Feb)", tips: ["Go early and carry water and snacks."],
    q: "Changa Manga Forest", tags: ["parks", "family", "daytrip"],
  },

  /* ===== GRAVEYARDS & SHRINES ===== */
  {
    id: "miani-sahib", kind: "rest", cat: "Graveyard", zone: "mall", photo: "miani-sahib",
    name: { en: "Miani Sahib Graveyard", ur: "قبرستان میانی صاحب" },
    about: "Lahore's oldest and largest graveyard, from the Mughal era, right in the middle of the city.",
    hint: "A great short-story writer lies here. Even the city cannot agree exactly where.",
    more: "Miani Sahib dates from the Mughal period and is the largest graveyard in central Lahore. Among those buried here are the writer Saadat Hasan Manto, the music composer Khawaja Khurshid Anwar, and Ghazi Ilm-ud-Din. The city administration has planned a catalogue of notable graves. It is still in daily use — visit quietly and modestly dressed.",
    notable: ["Saadat Hasan Manto (writer)", "Khawaja Khurshid Anwar (composer)", "Ghazi Ilm-ud-Din"],
    hours: "Daylight hours", entry: "free", fee: "Free",
    best: "Morning", tips: ["It is a working graveyard — respect funerals in progress.", "Ask the caretakers for directions to a specific grave."],
    q: "Miani Sahib Graveyard, Lahore", tags: ["rest", "people"],
  },
  {
    id: "gora-kabristan", kind: "rest", cat: "Christian cemetery", zone: "mall", photo: "gora-kabristan",
    name: { en: "Gora Kabristan", ur: "گورا قبرستان" },
    about: "A colonial-era Christian cemetery on Jail Road with Victorian headstones and surprising stories.",
    hint: "A princess of the last Sikh king's family rests among British soldiers.",
    more: "Gora Kabristan on Jail Road was developed after the British took Punjab and became their main cemetery in Lahore. It is one of the oldest Christian burial grounds in the city. Graves include Princess Bamba Sutherland, granddaughter of Maharaja Ranjit Singh; the war hero and educator Cecil Chaudhry; and the teacher Geoffrey Langlands.",
    notable: ["Princess Bamba Sutherland", "Cecil Chaudhry", "Geoffrey Langlands"],
    hours: "Daylight hours — ask at the gate", entry: "free", fee: "Free",
    best: "Morning", tips: ["Ask permission at the gate before photographing."],
    q: "Gora Kabristan, Jail Road, Lahore", tags: ["rest", "history"],
  },
  {
    id: "model-town-graveyard", kind: "rest", cat: "Graveyard", zone: "south", photo: "model-town-graveyard",
    name: { en: "Model Town Graveyard", ur: "ماڈل ٹاؤن قبرستان" },
    about: "A quiet neighbourhood graveyard where some of Urdu literature's biggest names rest.",
    hint: "A poet who wrote 'Bol, ke lab azad hain tere' lies here. So does a famous literary couple.",
    more: "The G Block graveyard in Model Town is where Faiz Ahmed Faiz was buried in 1984. The novelist Bano Qudsia was buried here in 2017, beside her husband, the writer and broadcaster Ashfaq Ahmed. Literary admirers visit on the writers' anniversaries.",
    notable: ["Faiz Ahmed Faiz", "Ashfaq Ahmed", "Bano Qudsia"],
    hours: "Daylight hours", entry: "free", fee: "Free",
    best: "Faiz's birthday, 13 February", tips: ["It is a residential area — keep visits quiet."],
    q: "Model Town G Block Graveyard, Lahore", tags: ["rest", "people"],
  },
  {
    id: "mian-mir", kind: "rest", cat: "Sufi shrine", zone: "mall", photo: "mian-mir",
    name: { en: "Shrine of Hazrat Mian Mir", ur: "مزار حضرت میاں میر" },
    about: "The shrine of a 16th–17th century Sufi saint revered by Muslims and Sikhs alike.",
    hint: "A Mughal prince called him his master. A Sikh tradition says he laid a famous foundation stone.",
    more: "Hazrat Mian Mir (d. 1635) was a Qadiri Sufi saint of Lahore and the spiritual guide of the Mughal prince Dara Shikoh. Sikh tradition holds that he laid the foundation stone of the Harmandir Sahib (Golden Temple) in Amritsar. His shrine is in the Mian Mir area, and the tomb of Dara Shikoh's wife, Nadira Begum, is nearby.",
    notable: ["Hazrat Mian Mir", "Nadira Begum's tomb (nearby)"],
    hours: "Open daily", entry: "free", fee: "Free",
    best: "Thursday evening", tips: ["Cover your head; remove shoes at the shrine."],
    q: "Mian Mir Shrine, Lahore", tags: ["rest", "spiritual", "history"],
  },
  {
    id: "shah-jamal", kind: "rest", cat: "Sufi shrine", zone: "gulberg", photo: "shah-jamal",
    name: { en: "Shrine of Shah Jamal", ur: "مزار شاہ جمال" },
    about: "A quiet Mughal-era Sufi shrine near Ichhra, visited for prayer and reflection.",
    hint: "A saint of the Mughal age, still remembered in a busy corner of modern Lahore.",
    more: "The shrine of Shah Jamal, a 17th-century Sufi of the Mughal era, stands near Ichhra on the edge of Gulberg. Devotees come through the day to pray and offer fateha. It is a place of worship, so visit quietly and respectfully.",
    notable: ["Shah Jamal (Sufi saint)"],
    hours: "Open daily", entry: "free", fee: "Free",
    best: "Morning or late afternoon", tips: ["Dress modestly; cover your head.", "Remove shoes at the shrine."],
    q: "Shah Jamal Shrine, Lahore", tags: ["rest", "spiritual"],
  },
  {
    id: "madho-lal-hussain", kind: "rest", cat: "Sufi shrine", zone: "east", photo: "madho-lal-hussain",
    name: { en: "Shrine of Madho Lal Hussain", ur: "مزار مادھو لال حسین" },
    about: "Resting place of Shah Hussain, the 16th-century Punjabi Sufi poet, near Shalimar Gardens.",
    hint: "Two names on one shrine: a poet and the disciple buried beside him.",
    more: "Shah Hussain (1538–1599) wrote kafis in Punjabi that are still read today. He is buried in Baghbanpura, near Shalimar Gardens, beside his beloved disciple Madho Lal, so the shrine is known as Madho Lal Hussain.",
    notable: ["Shah Hussain (poet)", "Madho Lal"],
    hours: "Open daily", entry: "free", fee: "Free",
    best: "Morning, before Shalimar Gardens", tips: ["Combine with Shalimar Gardens next door.", "Dress modestly; remove shoes at the shrine."],
    q: "Madho Lal Hussain Shrine, Baghbanpura, Lahore", tags: ["rest", "spiritual"],
  },
  {
    id: "bibi-pak-daman", kind: "rest", cat: "Shrine & graveyard", zone: "mall", photo: "bibi-pak-daman",
    name: { en: "Bibi Pak Daman", ur: "بی بی پاک دامن" },
    about: "One of Lahore's oldest shrines, dedicated to six holy women, hidden in the lanes near Garhi Shahu.",
    hint: "Six women, one shrine, and centuries of devotion in a quiet lane.",
    more: "Bibi Pak Daman ('the pure-veiled lady') is a shrine to six holy women, traditionally linked to the family of Ali ibn Abi Talib, who are believed to have come to Lahore centuries ago. The shrine sits among narrow lanes off Empress Road and is visited by devotees from all over Pakistan.",
    notable: ["Six holy women (Bibiyan Pak Daman)"],
    hours: "Open daily", entry: "free", fee: "Free",
    best: "Morning", tips: ["Women visitors are common; dress modestly."],
    q: "Bibi Pak Daman, Lahore", tags: ["rest", "spiritual"],
  },
];

/* ---------------- food near historical places ----------------
   Prices: coming soon (we only publish prices we have checked). */
LL.FOOD = [
  { id: "haveli-restaurant", photo: "f-haveli", phnote: "The view from Haveli", name: "Haveli Restaurant", near: ["badshahi-mosque", "lahore-fort"], where: "Fort Road Food Street", known: "Rooftop dining facing Badshahi Mosque", hours: "Listed 1 pm–1 am (weekends from 9 am) — confirm" },
  { id: "coocos-den", photo: "f-coocos", name: "Cooco's Den", near: ["badshahi-mosque", "lahore-fort"], where: "Fort Road Food Street", known: "Old haveli turned rooftop restaurant, full of paintings", hours: "Listed noon–1 am — confirm" },
  { id: "andaaz", photo: "fort-road", ps: 1, phnote: "Rooftop view, Fort Road", name: "Andaaz", near: ["badshahi-mosque", "lahore-fort"], where: "Fort Road Food Street", known: "Rooftop views and karahi", hours: "Confirm locally" },
  { id: "phajja", photo: "f-phajja", phnote: "Paye", name: "Phajja Siri Paye", near: ["badshahi-mosque", "hazuri-bagh"], where: "Heera Mandi, behind Badshahi Mosque", known: "Legendary siri paye breakfast", hours: "Early morning — confirm" },
  { id: "gawalmandi", photo: "f-gawalmandi", phnote: "Lahori nihari", name: "Gawalmandi Food Street", near: ["data-darbar", "wazir-khan-mosque"], where: "Gawalmandi, near the Walled City", known: "Traditional Lahori street food in an old-city setting", hours: "Evenings — confirm" },
  { id: "old-anarkali", photo: "anarkali", name: "Old Anarkali Food Street", near: ["anarkali-tomb", "lahore-museum", "gcu"], where: "Old Anarkali", known: "Lahori classics: nihari, chanay, kulfi", hours: "Evenings — confirm" },
  { id: "pak-tea-house-food", photo: "f-tea-house", phnote: "Neela Gumbad, next door", name: "Pak Tea House", near: ["lahore-museum", "gcu"], where: "The Mall, Neela Gumbad", known: "Tea and snacks in a historic writers' café", hours: "Confirm locally" },
  { id: "delhi-gate-street", name: "Delhi Gate street food", near: ["delhi-gate", "shahi-hammam", "wazir-khan-mosque"], where: "Inside Delhi Gate, Walled City", known: "Halwa puri, lassi and sweets along the Royal Trail", hours: "Mornings best" },
  { id: "lakshmi-chowk", photo: "f-lakshmi", name: "Lakshmi Chowk", near: ["railway-station", "minar-e-pakistan"], where: "McLeod Road", known: "A food crossroads famous for karahi and late-night eating", hours: "Late evening" },
];

/* ---------------- personalities ----------------
   place: links to a page on this site where you can "meet" them in Lahore */
LL.PEOPLE = [
  { id: "iqbal", name: { en: "Allama Muhammad Iqbal", ur: "علامہ محمد اقبال" }, years: "1877–1938", role: "Poet-philosopher", photo: "p-iqbal",
    about: "The poet who dreamed of Pakistan. He lived his last years in Lahore and is buried beside Badshahi Mosque.",
    hint: "The rooms where he spent his last years are still kept for visitors.",
    more: "Born in Sialkot, Iqbal studied at Government College Lahore and later in Cambridge, Heidelberg and Munich. His Urdu and Persian poetry — Bang-e-Dara, Bal-e-Jibril, Asrar-e-Khudi — shaped Muslim thought in South Asia, and his 1930 Allahabad address is remembered as the first call for a separate Muslim homeland. He died at Javed Manzil, Lahore, in 1938 and is buried at Hazuri Bagh.",
    places: [["site", "iqbal-tomb"], ["place", "javed-manzil"], ["site", "gcu"]] },
  { id: "data-ganj-bakhsh", name: { en: "Data Ganj Bakhsh (Ali Hujwiri)", ur: "داتا گنج بخش (علی ہجویری)" }, years: "d. c. 1072", role: "Sufi saint & scholar", photo: "data-darbar",
    about: "The 11th-century Sufi who made Lahore his home. People call the city 'Data ki Nagri' after him.",
    hint: "He wrote one of the oldest books on Sufism in Persian — in Lahore.",
    more: "Ali bin Usman Hujwiri came to Lahore from Ghazni around 1039 and stayed until his death. His book Kashf al-Mahjub ('Unveiling of the Hidden') is one of the earliest treatises on Sufism in Persian. His shrine, Data Darbar, is the most visited shrine in Pakistan, and Lahore is still called Data ki Nagri, the city of Data.",
    places: [["site", "data-darbar"]] },
  { id: "shah-hussain", name: { en: "Shah Hussain", ur: "شاہ حسین" }, years: "1538–1599", role: "Punjabi Sufi poet", photo: "p-shah-hussain",
    about: "The poet of Punjabi kafis — short verses of longing still read across Punjab.",
    hint: "He lies beside his disciple, and the shrine carries both their names.",
    more: "Shah Hussain was born in Lahore and became one of the first great poets of Punjabi Sufi verse, writing short kafis about love, longing and the self. He is buried at Baghbanpura, near Shalimar Gardens, beside his disciple Madho Lal.",
    places: [["place", "madho-lal-hussain"], ["site", "shalimar-gardens"]] },
  { id: "mian-mir", name: { en: "Hazrat Mian Mir", ur: "حضرت میاں میر" }, years: "c. 1550–1635", role: "Sufi saint", photo: "p-mian-mir",
    about: "A Sufi of Lahore honoured by Mughal princes and in Sikh tradition alike.",
    hint: "A Mughal crown prince called himself his student.",
    more: "Mian Mir was a Qadiri Sufi who lived simply in Lahore and was the spiritual master of Prince Dara Shikoh. Sikh tradition says he laid the foundation stone of the Harmandir Sahib in Amritsar. His shrine draws visitors of different faiths.",
    places: [["place", "mian-mir"]] },
  { id: "ranjit-singh", name: { en: "Maharaja Ranjit Singh", ur: "مہاراجہ رنجیت سنگھ" }, years: "1780–1839", role: "Founder of the Sikh Empire", photo: "p-ranjit-singh",
    about: "The 'Lion of Punjab', who ruled a vast empire from Lahore Fort for forty years.",
    hint: "The Koh-i-Noor diamond was once kept in his fort's treasury.",
    more: "Ranjit Singh took Lahore in 1799 and made it the capital of the Sikh Empire, which stretched from the Khyber Pass to Kashmir. He held the Koh-i-Noor diamond, rebuilt parts of Lahore Fort and the city walls, and is commemorated by his samadhi between the Fort and Badshahi Mosque.",
    places: [["site", "ranjit-samadhi"], ["site", "lahore-fort"], ["place", "gora-kabristan"]] },
  { id: "ganga-ram", name: { en: "Sir Ganga Ram", ur: "سر گنگا رام" }, years: "1851–1927", role: "Engineer & philanthropist", photo: "p-ganga-ram",
    about: "Often called the father of modern Lahore — he designed many of The Mall's landmark buildings.",
    hint: "Count the buildings on The Mall he designed. You'll need two hands.",
    more: "Ganga Ram was a civil engineer whose buildings define colonial Lahore: the General Post Office, the Lahore Museum, the Mayo School of Arts (now NCA), Hailey College of Commerce and more. He also founded the Sir Ganga Ram Hospital, which still serves the city. Writer Saadat Hasan Manto wrote a famous story about his statue in 1947.",
    places: [["site", "lahore-museum"], ["place", "nca"]] },
  { id: "faiz", name: { en: "Faiz Ahmed Faiz", ur: "فیض احمد فیض" }, years: "1911–1984", role: "Poet", photo: "p-faiz",
    about: "The most loved Urdu poet of the 20th century, whose verses became songs of protest and love.",
    hint: "Every February, Alhamra fills up for three days in his name.",
    more: "Faiz studied at Government College Lahore, edited The Pakistan Times, and was jailed for his politics — some of his best poems were written in prison. Collections like Naqsh-e-Faryadi and Dast-e-Saba made him the voice of hope and resistance. He was nominated for the Nobel Prize and is buried in the Model Town graveyard. The Faiz Festival at Alhamra celebrates him every year.",
    places: [["place", "model-town-graveyard"], ["place", "alhamra"], ["place", "pak-tea-house"]] },
  { id: "manto", name: { en: "Saadat Hasan Manto", ur: "سعادت حسن منٹو" }, years: "1912–1955", role: "Short-story writer", photo: "p-manto",
    about: "The fearless storyteller of Partition, who moved to Lahore in 1948 and wrote some of his greatest stories here.",
    hint: "He wrote his own epitaph months before he died.",
    more: "Manto moved from Bombay to Lahore in 1948. His Partition stories — Toba Tek Singh, Thanda Gosht, Khol Do — were so frank that he was tried for obscenity several times. He lived on Lakshmi Mansions off The Mall and died in Lahore in 1955. He is buried in Miani Sahib.",
    places: [["place", "miani-sahib"], ["place", "pak-tea-house"]] },
  { id: "noor-jehan", name: { en: "Madam Noor Jehan", ur: "ملکہ ترنم نور جہاں" }, years: "1926–2000", role: "Singer & actress", photo: "p-noor-jehan",
    about: "Malika-e-Tarannum, the Queen of Melody — the voice of Pakistani film music for half a century.",
    hint: "Lahore's film studios were her home for half a century.",
    more: "Born in Kasur, Noor Jehan became a film star in Bombay before moving to Pakistan in 1947 and settling in Lahore, the centre of the film industry (Lollywood). She sang thousands of songs in Urdu and Punjabi, and her 1965 war songs are still remembered. She died in Karachi in 2000.",
    places: [] },
  { id: "bhagat-singh", name: { en: "Bhagat Singh", ur: "بھگت سنگھ" }, years: "1907–1931", role: "Revolutionary", photo: "p-bhagat-singh",
    about: "The young revolutionary who studied and was executed in Lahore, and became a hero across Punjab.",
    hint: "He was hanged at 23. The jail is gone; a chowk remembers him.",
    more: "Bhagat Singh studied at the National College in Lahore and became a leading figure in the armed struggle against British rule. He was hanged at Lahore Central Jail on 23 March 1931 with Rajguru and Sukhdev. The jail was later demolished; the area is now Shadman, and the chowk at the site is linked to his memory.",
    places: [] },
  { id: "chughtai", name: { en: "Abdur Rahman Chughtai", ur: "عبدالرحمٰن چغتائی" }, years: "1897–1975", role: "Painter", photo: "lahore-museum",
    about: "The painter who gave Pakistan its own art style, born inside Lahore's Walled City.",
    hint: "Look at the old Pakistani stamps. You've probably already seen his work.",
    more: "Born in Lahore's Walled City, Chughtai developed a flowing, Mughal-and-Persian-inspired style and became Pakistan's first major modern painter. He designed some of Pakistan's early postage stamps, and a museum of his work is kept in Lahore.",
    places: [["site", "lahore-museum"]] },
  { id: "ashfaq-bano", name: { en: "Ashfaq Ahmed & Bano Qudsia", ur: "اشفاق احمد اور بانو قدسیہ" }, years: "1925–2004 · 1928–2017", role: "Writers",
    about: "Lahore's best-loved literary couple — he the storyteller of 'Zavia', she the author of 'Raja Gidh'.",
    hint: "Their house had a name. Writers still talk about evenings there.",
    more: "Ashfaq Ahmed wrote stories and plays and became famous for his TV talks, Zavia. Bano Qudsia's novel Raja Gidh is a classic of Urdu fiction. They lived in Model Town in a house called Dastan Sarai, and are buried side by side in the Model Town graveyard.",
    places: [["place", "model-town-graveyard"]] },
  { id: "bapsi-sidhwa", name: { en: "Bapsi Sidhwa", ur: "باپسی سدھوا" }, years: "1938–2024", role: "Novelist", photo: "p-bapsi-sidhwa",
    about: "The Lahore novelist whose 'Ice Candy Man' showed Partition through a child's eyes.",
    hint: "A famous film director turned her Lahore novel into a film called 'Earth'.",
    more: "Bapsi Sidhwa grew up in Lahore's Parsi community. Her novel Ice Candy Man (Cracking India) tells the story of Partition in Lahore through a young Parsi girl, and was filmed by Deepa Mehta as Earth (1998). Her other novels include The Crow Eaters. She died in 2024.",
    places: [] },
  { id: "wasim-akram", name: { en: "Wasim Akram", ur: "وسیم اکرم" }, years: "b. 1966", role: "Cricketer", photo: "p-wasim-akram",
    about: "The Sultan of Swing — born in Lahore, and one of the greatest fast bowlers ever.",
    hint: "Two balls in a World Cup final are still replayed in Lahore's tea stalls.",
    more: "Born in Lahore, Wasim Akram played for Pakistan from 1984 to 2003 and took over 900 international wickets. His two wickets in a row in the 1992 World Cup final helped Pakistan win the cup. He is widely regarded as one of the best left-arm fast bowlers in history.",
    places: [["place", "gaddafi"]] },
];

/* ---------------- cultural events ----------------
   status:
     verified  — confirmed by the organiser or major press
     listed    — listed on a public calendar, not confirmed by us
     tradition — a long-running weekly/annual tradition (dates not announced)
   access: kept "Not confirmed" until the organiser confirms (never inferred) */
LL.EVENTS = [
  { id: "wagah-daily", title: "Wagah border flag ceremony", cat: "Ceremony", venue: "Wagah Border", zone: "east", place: "wagah",
    daily: true, time: "Daily, before sunset", price: "free", status: "tradition", access: "Not confirmed",
    about: "The famous flag-lowering ceremony, every evening before sunset. Bring an original ID.", source: null },
  { id: "perveen-shakir-fest", title: "Perveen Shakir Urdu Literature Festival", cat: "Literature", venue: "Alhamra Art Gallery", zone: "mall", place: "alhamra", ps: 1,
    start: "2026-12-19", price: "unknown", status: "listed", access: "Not confirmed",
    about: "A festival of Urdu literature in memory of the poet Perveen Shakir. Seen on a public events calendar — confirm with the organiser.", source: "https://allevents.in/lahore/december" },
  { id: "libf-2027", title: "Lahore International Book Fair 2027", cat: "Books", venue: "Expo Centre Lahore (Halls 1–3)", zone: "south", place: "expo-centre", ps: 1,
    start: "2027-01-20", end: "2027-01-24", price: "unknown", status: "listed", access: "Not confirmed",
    about: "Pakistan's biggest five-day book fair, with publishers from across the country. Dates listed by several event calendars.", source: "https://pakexpo.pk/upcoming-expos/upcoming-expos-in-lahore/" },
  { id: "faiz-2027", title: "Faiz Festival 2027", cat: "Literature & music", venue: "Alhamra Arts Council", zone: "mall", place: "alhamra", photo: "p-faiz",
    month: "2027-02", price: "unknown", status: "listed", access: "Not confirmed",
    about: "Three days of talks, music and theatre for Faiz Ahmed Faiz. Usually held in February — 2027 dates not yet announced.", source: null },
  { id: "llf-2027", title: "Lahore Literary Festival 2027", cat: "Literature", venue: "Alhamra Arts Council", zone: "mall", place: "alhamra", photo: "ev-llf",
    start: "2027-02-19", end: "2027-02-21", price: "unknown", status: "listed", access: "Not confirmed",
    about: "Writers, historians and artists from around the world. Dates from a travel listing — not yet confirmed by the festival.", source: "https://tripmarshals.com/events/lahore-literary-festival-llf" },
  { id: "basant-2027", title: "Basant 2027 (Jashn-e-Baharan)", cat: "Festival", venue: "Across Lahore", zone: "walled", photo: "ev-basant",
    month: "2027-02", price: "free", status: "listed", access: "Not confirmed",
    about: "Lahore's kite festival returned in February 2026 after years of a ban. Whether it will be allowed in 2027 has not been announced.", source: null },
  /* naat & mehfil — religious nights; dates follow the Islamic calendar */
  { id: "shab-e-meraj-2027", title: "Shab-e-Meraj: mehfil-e-naat & prayers", cat: "Naat & mehfil", venue: "Mosques across Lahore", zone: "walled", photo: "wazir-khan-mosque",
    start: "2027-01-05", moon: true, price: "free", status: "listed", access: "Not confirmed",
    about: "On the night of 27 Rajab, mosques across Lahore hold mehfil-e-naat, Quran recitation and special prayers. Expected on the night of 5 January 2027 — the exact night depends on the moon.", source: "https://en.dailypakistan.com.pk/09-Dec-2026/when-is-rajab-1448-in-pakistan-moon-sighting-set-for-december-10" },
  { id: "shab-e-barat-2027", title: "Shab-e-Barat: mahafil-e-naat & qirat", cat: "Naat & mehfil", venue: "Badshahi Mosque & mosques across Lahore", zone: "walled", site: "badshahi-mosque",
    start: "2027-01-23", moon: true, price: "free", status: "listed", access: "Not confirmed",
    about: "On the 15th night of Sha'ban, the Punjab Auqaf Department usually arranges mahafil-e-qirat, hamd-o-naat and durood-o-salam in Lahore's mosques. Expected on the night of 23 January 2027, by moon sighting.", source: "https://www.thenews.com.pk/print/1047667-shab-e-barat-observed-with-religious-spirit" },
  { id: "shabina-qadr-2027", title: "Laylatul Qadr: Mehfil-e-Shabina at Badshahi Mosque", cat: "Naat & mehfil", venue: "Badshahi Mosque", zone: "walled", site: "badshahi-mosque", ps: 2,
    month: "2027-03", moon: true, price: "free", status: "listed", access: "Not confirmed",
    about: "On the 27th night of Ramadan, a Mehfil-e-Shabina and a special collective prayer are held at Badshahi Mosque under the Punjab Auqaf Department. Ramadan 2027 is expected to begin around 8–9 February, so this night should fall in early March.", source: "https://www.app.com.pk/?p=967386" },
  { id: "mawlid-2027", title: "Eid Milad-un-Nabi ﷺ: Mawlid conference & mehfil-e-milad", cat: "Naat & mehfil", venue: "Minar-e-Pakistan (Greater Iqbal Park)", zone: "walled", site: "minar-e-pakistan",
    month: "2027-08", moon: true, price: "free", status: "listed", access: "Not confirmed",
    about: "On the night of 11–12 Rabi ul Awwal, Minhaj-ul-Quran has for decades held its International Mawlid-un-Nabi Conference at Minar-e-Pakistan, with naat and speeches, while mehfil-e-milad gatherings fill mosques and streets across the city. Expected in mid-August 2027; the 2027 conference has not been announced yet.", source: "https://www.minhaj.org/english/Lahore/tid/77/The-Annual-International-Mawlid-Conference.html" },
  /* past */
  { id: "basant-2026", title: "Basant 2026", cat: "Festival", venue: "Across Lahore", zone: "walled", photo: "ev-basant",
    start: "2026-02-06", end: "2026-02-08", price: "free", status: "verified", access: "Not confirmed",
    about: "The Punjab government allowed a three-day Basant in Lahore only, with safety rules for kites and strings.", source: "https://www.dawn.com/news/1960318" },
  { id: "faiz-2026", title: "Faiz Festival 2026 (10th edition)", cat: "Literature & music", venue: "Alhamra Arts Council", zone: "mall", place: "alhamra", photo: "p-faiz", ps: 1,
    start: "2026-02-13", end: "2026-02-15", price: "unknown", status: "verified", access: "Not confirmed",
    about: "The tenth Faiz Festival: around 40 sessions and 25 book launches over three days.", source: "https://images.dawn.com/news/1194888/the-faiz-festival-is-returning-to-lahore-for-its-10th-edition" },
];

/* where to watch films */
LL.CINEMAS = [
  { name: "Cinepax", where: "Packages Mall · Amanah Mall · Lake City" },
  { name: "Universal Cinemas", where: "Emporium Mall, Johar Town" },
  { name: "CUE Cinemas", where: "Boulevard 57, Gulberg" },
  { name: "Super Cinema", where: "Vogue Tower · Royal Palm" },
  { name: "Cinestar", where: "Township · Xinhua Mall · DHA Phase 6" },
];

/* entry fees we know (for the budget estimate). Rs per local adult. */
LL.ENTRY_FEES = {
  "lahore-fort": 100, "shalimar-gardens": 100, "badshahi-mosque": 0, "wazir-khan-mosque": 0,
  "minar-e-pakistan": 0, "iqbal-park": 0, "data-darbar": 0, "iqbal-tomb": 0, "hazuri-bagh": 0, "lahore-zoo": 100,
  "shahi-hammam": 50, "lahore-museum": 50, "jahangir-tomb": 50, "nur-jahan-tomb": 50, "quaid-library": 20,
};
