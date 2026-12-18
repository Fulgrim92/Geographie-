const RAW={
EU:`008|AL|Albanien|Tirana|41.33|19.82
020|AD|Andorra|Andorra la Vella|42.51|1.52
040|AT|Österreich|Wien|48.21|16.37
112|BY|Belarus|Minsk|53.9|27.57
056|BE|Belgien|Brüssel|50.85|4.35
070|BA|Bosnien und Herzegowina|Sarajevo|43.86|18.41
100|BG|Bulgarien|Sofia|42.7|23.32
191|HR|Kroatien|Zagreb|45.81|15.98
196|CY|Zypern|Nikosia|35.17|33.37
203|CZ|Tschechien|Prag|50.08|14.44
208|DK|Dänemark|Kopenhagen|55.68|12.57
233|EE|Estland|Tallinn|59.44|24.75
246|FI|Finnland|Helsinki|60.17|24.94
250|FR|Frankreich|Paris|48.86|2.35
276|DE|Deutschland|Berlin|52.52|13.4
300|GR|Griechenland|Athen|37.98|23.73
348|HU|Ungarn|Budapest|47.5|19.04
352|IS|Island|Reykjavík|64.15|-21.94
372|IE|Irland|Dublin|53.35|-6.26
380|IT|Italien|Rom|41.9|12.5
XK|XK|Kosovo|Pristina|42.66|21.17
428|LV|Lettland|Riga|56.95|24.11
438|LI|Liechtenstein|Vaduz|47.14|9.52
440|LT|Litauen|Vilnius|54.69|25.28
442|LU|Luxemburg|Luxemburg|49.61|6.13
470|MT|Malta|Valletta|35.9|14.51
498|MD|Moldau|Chișinău|47.01|28.86
492|MC|Monaco|Monaco|43.73|7.42
499|ME|Montenegro|Podgorica|42.44|19.26
528|NL|Niederlande|Amsterdam|52.37|4.9
807|MK|Nordmazedonien|Skopje|42|21.43
578|NO|Norwegen|Oslo|59.91|10.75
616|PL|Polen|Warschau|52.23|21.01
620|PT|Portugal|Lissabon|38.72|-9.14
642|RO|Rumänien|Bukarest|44.43|26.1
643|RU|Russland|Moskau|55.75|37.62
674|SM|San Marino|San Marino|43.94|12.45
688|RS|Serbien|Belgrad|44.82|20.46
703|SK|Slowakei|Bratislava|48.15|17.11
705|SI|Slowenien|Ljubljana|46.05|14.51
724|ES|Spanien|Madrid|40.42|-3.7
752|SE|Schweden|Stockholm|59.33|18.07
756|CH|Schweiz|Bern|46.95|7.45
804|UA|Ukraine|Kiew|50.45|30.52
826|GB|Vereinigtes Königreich|London|51.51|-0.13
336|VA|Vatikanstadt|Vatikanstadt|41.9|12.45`,
AS:`004|AF|Afghanistan|Kabul|34.53|69.17
051|AM|Armenien|Jerewan|40.18|44.51
031|AZ|Aserbaidschan|Baku|40.41|49.87
048|BH|Bahrain|Manama|26.23|50.59
050|BD|Bangladesch|Dhaka|23.81|90.41
064|BT|Bhutan|Thimphu|27.47|89.64
096|BN|Brunei|Bandar Seri Begawan|4.89|114.94
116|KH|Kambodscha|Phnom Penh|11.56|104.92
156|CN|China|Peking|39.9|116.4
268|GE|Georgien|Tiflis|41.72|44.79
356|IN|Indien|Neu-Delhi|28.61|77.21
360|ID|Indonesien|Jakarta|-6.21|106.85
364|IR|Iran|Teheran|35.69|51.39
368|IQ|Irak|Bagdad|33.31|44.36
376|IL|Israel|Jerusalem|31.78|35.22
392|JP|Japan|Tokio|35.68|139.69
400|JO|Jordanien|Amman|31.95|35.93
398|KZ|Kasachstan|Astana|51.17|71.43
414|KW|Kuwait|Kuwait-Stadt|29.38|47.99
417|KG|Kirgisistan|Bischkek|42.87|74.59
418|LA|Laos|Vientiane|17.97|102.63
422|LB|Libanon|Beirut|33.89|35.5
458|MY|Malaysia|Kuala Lumpur|3.14|101.69
462|MV|Malediven|Malé|4.18|73.51
496|MN|Mongolei|Ulaanbaatar|47.89|106.91
104|MM|Myanmar|Naypyidaw|19.76|96.08
524|NP|Nepal|Kathmandu|27.72|85.32
408|KP|Nordkorea|Pjöngjang|39.04|125.76
512|OM|Oman|Maskat|23.59|58.41
586|PK|Pakistan|Islamabad|33.68|73.05
275|PS|Palästina|Ramallah|31.9|35.2
608|PH|Philippinen|Manila|14.6|120.98
634|QA|Katar|Doha|25.29|51.53
682|SA|Saudi-Arabien|Riad|24.71|46.68
702|SG|Singapur|Singapur|1.35|103.82
410|KR|Südkorea|Seoul|37.57|126.98
144|LK|Sri Lanka|Sri Jayewardenepura Kotte|6.89|79.9
760|SY|Syrien|Damaskus|33.51|36.29
158|TW|Taiwan|Taipeh|25.03|121.57
762|TJ|Tadschikistan|Duschanbe|38.56|68.79
764|TH|Thailand|Bangkok|13.76|100.5
626|TL|Osttimor|Dili|-8.56|125.57
792|TR|Türkei|Ankara|39.93|32.86
795|TM|Turkmenistan|Aschgabat|37.96|58.33
784|AE|Vereinigte Arabische Emirate|Abu Dhabi|24.45|54.38
860|UZ|Usbekistan|Taschkent|41.3|69.24
704|VN|Vietnam|Hanoi|21.03|105.85
887|YE|Jemen|Sanaa|15.37|44.19`,
AF:`012|DZ|Algerien|Algier|36.75|3.06
024|AO|Angola|Luanda|-8.84|13.23
204|BJ|Benin|Porto-Novo|6.5|2.63
072|BW|Botswana|Gaborone|-24.65|25.91
854|BF|Burkina Faso|Ouagadougou|12.37|-1.52
108|BI|Burundi|Gitega|-3.43|29.93
132|CV|Kap Verde|Praia|14.93|-23.51
120|CM|Kamerun|Yaoundé|3.87|11.52
140|CF|Zentralafrikanische Republik|Bangui|4.39|18.56
148|TD|Tschad|N’Djamena|12.13|15.06
174|KM|Komoren|Moroni|-11.7|43.26
178|CG|Republik Kongo|Brazzaville|-4.27|15.28
180|CD|DR Kongo|Kinshasa|-4.32|15.31
384|CI|Elfenbeinküste|Yamoussoukro|6.83|-5.29
262|DJ|Dschibuti|Dschibuti|11.59|43.15
818|EG|Ägypten|Kairo|30.04|31.24
226|GQ|Äquatorialguinea|Ciudad de la Paz|1.59|10.82
232|ER|Eritrea|Asmara|15.32|38.93
748|SZ|Eswatini|Mbabane|-26.31|31.14
231|ET|Äthiopien|Addis Abeba|9.03|38.74
266|GA|Gabun|Libreville|0.42|9.47
270|GM|Gambia|Banjul|13.45|-16.58
288|GH|Ghana|Accra|5.6|-0.19
324|GN|Guinea|Conakry|9.64|-13.58
624|GW|Guinea-Bissau|Bissau|11.86|-15.6
404|KE|Kenia|Nairobi|-1.29|36.82
426|LS|Lesotho|Maseru|-29.31|27.48
430|LR|Liberia|Monrovia|6.3|-10.8
434|LY|Libyen|Tripolis|32.89|13.19
450|MG|Madagaskar|Antananarivo|-18.88|47.51
454|MW|Malawi|Lilongwe|-13.96|33.77
466|ML|Mali|Bamako|12.64|-8
478|MR|Mauretanien|Nouakchott|18.08|-15.98
480|MU|Mauritius|Port Louis|-20.16|57.5
504|MA|Marokko|Rabat|34.02|-6.84
508|MZ|Mosambik|Maputo|-25.97|32.57
516|NA|Namibia|Windhoek|-22.56|17.08
562|NE|Niger|Niamey|13.51|2.11
566|NG|Nigeria|Abuja|9.06|7.49
646|RW|Ruanda|Kigali|-1.95|30.06
678|ST|São Tomé und Príncipe|São Tomé|0.34|6.73
686|SN|Senegal|Dakar|14.72|-17.47
690|SC|Seychellen|Victoria|-4.62|55.45
694|SL|Sierra Leone|Freetown|8.48|-13.23
706|SO|Somalia|Mogadischu|2.05|45.32
710|ZA|Südafrika|Pretoria|-25.75|28.19
728|SS|Südsudan|Juba|4.85|31.58
729|SD|Sudan|Khartum|15.5|32.56
834|TZ|Tansania|Dodoma|-6.16|35.75
768|TG|Togo|Lomé|6.13|1.22
788|TN|Tunesien|Tunis|36.81|10.18
800|UG|Uganda|Kampala|0.35|32.58
894|ZM|Sambia|Lusaka|-15.39|28.32
716|ZW|Simbabwe|Harare|-17.83|31.05`,
NA:`028|AG|Antigua und Barbuda|Saint John’s|17.12|-61.85
044|BS|Bahamas|Nassau|25.05|-77.35
052|BB|Barbados|Bridgetown|13.1|-59.61
084|BZ|Belize|Belmopan|17.25|-88.77
124|CA|Kanada|Ottawa|45.42|-75.7
188|CR|Costa Rica|San José|9.93|-84.08
192|CU|Kuba|Havanna|23.11|-82.37
212|DM|Dominica|Roseau|15.3|-61.39
214|DO|Dominikanische Republik|Santo Domingo|18.49|-69.93
222|SV|El Salvador|San Salvador|13.69|-89.22
308|GD|Grenada|St. George’s|12.05|-61.75
320|GT|Guatemala|Guatemala-Stadt|14.63|-90.51
332|HT|Haiti|Port-au-Prince|18.54|-72.34
340|HN|Honduras|Tegucigalpa|14.07|-87.19
388|JM|Jamaika|Kingston|17.97|-76.79
484|MX|Mexiko|Mexiko-Stadt|19.43|-99.13
558|NI|Nicaragua|Managua|12.11|-86.24
591|PA|Panama|Panama-Stadt|8.98|-79.52
659|KN|St. Kitts und Nevis|Basseterre|17.3|-62.72
662|LC|St. Lucia|Castries|14.01|-60.99
670|VC|St. Vincent und die Grenadinen|Kingstown|13.16|-61.23
780|TT|Trinidad und Tobago|Port of Spain|10.65|-61.51
840|US|USA|Washington, D.C.|38.9|-77.04`,
SA:`032|AR|Argentinien|Buenos Aires|-34.6|-58.38
068|BO|Bolivien|Sucre|-19.03|-65.26
076|BR|Brasilien|Brasília|-15.79|-47.88
152|CL|Chile|Santiago de Chile|-33.45|-70.67
170|CO|Kolumbien|Bogotá|4.71|-74.07
218|EC|Ecuador|Quito|-0.18|-78.47
328|GY|Guyana|Georgetown|6.8|-58.16
600|PY|Paraguay|Asunción|-25.26|-57.58
604|PE|Peru|Lima|-12.05|-77.04
740|SR|Suriname|Paramaribo|5.85|-55.2
858|UY|Uruguay|Montevideo|-34.9|-56.16
862|VE|Venezuela|Caracas|10.48|-66.9`,
OC:`036|AU|Australien|Canberra|-35.28|149.13
242|FJ|Fidschi|Suva|-18.14|178.44
296|KI|Kiribati|South Tarawa|1.33|172.98
584|MH|Marshallinseln|Majuro|7.09|171.38
583|FM|Mikronesien|Palikir|6.92|158.16
520|NR|Nauru|Yaren|-0.55|166.92
554|NZ|Neuseeland|Wellington|-41.29|174.78
585|PW|Palau|Ngerulmud|7.5|134.62
598|PG|Papua-Neuguinea|Port Moresby|-9.44|147.18
882|WS|Samoa|Apia|-13.83|-171.77
090|SB|Salomonen|Honiara|-9.43|159.95
776|TO|Tonga|Nukuʻalofa|-21.14|-175.2
798|TV|Tuvalu|Funafuti|-8.52|179.2
548|VU|Vanuatu|Port Vila|-17.73|168.32`};
const CONT={W:"Welt",EU:"Europa",AS:"Asien",AF:"Afrika",NA:"Nordamerika",SA:"Südamerika",OC:"Ozeanien"};
const REGBOX={W:null,EU:[-12,35,42,70],AS:[32,-9,145,54],AF:[-18,-35,52,37],NA:[-128,8,-60,60],SA:[-82,-55,-34,12],OC:[112,-46,182,6]};
const TERR={"Greenland":"Grönland (Dänemark)","W. Sahara":"Westsahara (umstritten)","Puerto Rico":"Puerto Rico (USA)","New Caledonia":"Neukaledonien (Frankreich)","Falkland Is.":"Falklandinseln (Großbritannien)","Fr. Polynesia":"Französisch-Polynesien","Faeroe Is.":"Färöer (Dänemark)","Hong Kong":"Hongkong (China)","Macao":"Macau (China)","Fr. S. Antarctic Lands":"Französische Südgebiete","Guam":"Guam (USA)","Bermuda":"Bermuda (Großbritannien)","Aruba":"Aruba (Niederlande)","Curaçao":"Curaçao (Niederlande)","Åland":"Åland (Finnland)","Isle of Man":"Isle of Man","Jersey":"Jersey","Guernsey":"Guernsey","Siachen Glacier":"Siachen-Gletscher (umstritten)","Cayman Is.":"Kaimaninseln (Großbritannien)","N. Mariana Is.":"Nördliche Marianen (USA)","American Samoa":"Amerikanisch-Samoa (USA)","Cook Is.":"Cookinseln","Niue":"Niue","Saint Helena":"St. Helena (Großbritannien)"};


const C=[], byId={};
for(const cont in RAW) for(const line of RAW[cont].split("\n")){
  const [id,a2,name,cap,lat,lon]=line.split("|");
  const c={id,a2,name,cap,lat:+lat,lon:+lon,cont,flag:"vendor/flags/"+a2.toLowerCase()+".svg"};
  C.push(c); byId[id]=c;
}
export {C,byId,CONT,REGBOX,TERR};
