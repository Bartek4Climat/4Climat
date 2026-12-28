// Karty do wiadomości ofertowych. Zamknięty słownik, bez interpretowania tekstu marketingowego.
const AirMail=(()=>{
 const countries={Daikin:'Japonia',Toshiba:'Japonia',Panasonic:'Japonia',Mitsubishi:'Japonia','Mitsubishi Electric':'Japonia',
  Samsung:'Korea Południowa',LG:'Korea Południowa',Gree:'Chiny',Haier:'Chiny',Viessmann:'Niemcy'}
 const origin=p=>Object.hasOwn(countries,p.marka)?countries[p.marka]:''
 // Profil wskazuje konkretne modele jednostek. Rozróżniamy też serię i rodzaj
 // zestawu, bo ten sam kod występuje w kilku konfiguracjach z różnym wyposażeniem.
 // Kolumny: marka, seria, rodzaj, kody jednostek, sześć funkcji w kolejności prezentacji.
 const models=[
  ["Daikin","Comfora","in","FTXP20N9 FTXP25N9 FTXP35N9","three comfort app voice eco airDry"],
  ["Daikin","Comfora","split","FTXP20N9 FTXP25N9 FTXP35N9 FTXP50N9 FTXP60N FTXP71N","three comfort app voice eco airDry"],
  ["Daikin","Emura","in","FTXJ20AB9 FTXJ20AS9 FTXJ20AW9 FTXJ25AB9 FTXJ25AS9 FTXJ25AW9 FTXJ35AB9 FTXJ35AS9 FTXJ35AW9 FTXJ42AB9 FTXJ42AS9 FTXJ42AW9 FTXJ50AB9 FTXJ50AS9 FTXJ50AW9","wall purify app map three week"],
  ["Daikin","Emura","split","FTXJ20AB9 FTXJ20AS9 FTXJ20AW9 FTXJ25AB9 FTXJ25AS9 FTXJ25AW9 FTXJ35AB9 FTXJ35AS9 FTXJ35AW9 FTXJ42AB9 FTXJ42AS9 FTXJ42AW9 FTXJ50AB9 FTXJ50AS9 FTXJ50AW9","wall warm purify app map three"],
  ["Daikin","kanałowy FDXM","split","FDXM25F9 FDXM35F9 FDXM50F9 FDXM60F9","auto airDry week motor filter resume"],
  ["Daikin","kasetonowy FCAG (nawiew obwodowy)","split","FCAG35B FCAG50B FCAG60B","round splitVane pump autoFan auto away"],
  ["Daikin","kasetonowy FFA (kaseta płaska)","split","FFA25A9 FFA35A9 FFA50A9 FFA60A9","four splitVane pump motor airDry away"],
  ["Daikin","Perfera przypodłogowa","in","CVXM20B FVXM25B FVXM35B FVXM50B","floor radiant purify airDry smell swing"],
  ["Daikin","Perfera przypodłogowa","split","FVXM25B FVXM35B FVXM50B","floor radiant warm purify week airDry"],
  ["Daikin","Perfera","in","CTXM15A FTXM20A FTXM25A FTXM35A FTXM42A FTXM50A FTXM60A FTXM71A","move purify three week app airDry"],
  ["Daikin","Perfera","split","FTXM20A FTXM25A FTXM35A FTXM42A FTXM50A FTXM60A FTXM71A","move purify warm three app airDry"],
  ["Daikin","Sensira FTXF","split","FTXF20F FTXF25F FTXF35F FTXF42F FTXF50F FTXF60F FTXF71F","speed swing airDry quiet timer filter"],
  ["Daikin","Sensira","in","CTXF20F CTXF25F CTXF35F","speed swing airDry quiet daily autoFan"],
  ["Daikin","Stylish ciemne drewno","in","CTXA15DY FTXA20DY FTXA25DY FTXA35DY FTXA42DY FTXA50DY","wall map purify app three sleep"],
  ["Daikin","Stylish ciemne drewno","split","FTXA20DY FTXA35DY FTXA42DY FTXA50DY","wall map purify app three sleep"],
  ["Daikin","Stylish ciemnobrązowa skóra","split","FTXA35DL FTXA42DL","wall map purify app three sleep"],
  ["Daikin","Stylish ciemnobrązowa skóra","in","CTXA15DL FTXA20DL FTXA25DL FTXA35DL FTXA42DL FTXA50DL","wall map purify app three sleep"],
  ["Daikin","Stylish Drewno","split","FTXA25DY","wall map purify app three sleep"],
  ["Daikin","Stylish jasne drewno","split","FTXA20DP FTXA25DP FTXA35DP FTXA42DP FTXA50DP","wall map purify app three sleep"],
  ["Daikin","Stylish jasne drewno","in","CTXA15DP FTXA20DP FTXA25DP FTXA35DP FTXA42DP FTXA50DP","wall map purify app three sleep"],
  ["Daikin","Stylish Kolorowa tkanina","in","CTXA15DC FTXA20DC FTXA25DC FTXA35DC FTXA42DC FTXA50DC","wall map purify app three sleep"],
  ["Daikin","Stylish Kolorowa tkanina","split","FTXA20DC FTXA25DC FTXA35DC FTXA42DC FTXA50DC","wall map purify app three sleep"],
  ["Daikin","Stylish skóra","split","FTXA20DL FTXA50DL","wall map purify app three sleep"],
  ["Daikin","Stylish Skóra","split","FTXA25DL","wall map purify app three sleep"],
  ["Daikin","Stylish Szara tkanina","in","CTXA15DG FTXA20DG FTXA25DG FTXA35DG FTXA42DG FTXA50DG","wall map purify app three sleep"],
  ["Daikin","Stylish Szara tkanina","split","FTXA20DG FTXA25DG FTXA35DG FTXA42DG FTXA50DG","wall map purify app three sleep"],
  ["Daikin","Stylish","in","CTXA15CB CTXA15CS CTXA15CW FTXA20CB FTXA20CS FTXA20CW FTXA25CB FTXA25CS FTXA25CW FTXA35CB FTXA35CS FTXA35CW FTXA42CB FTXA42CS FTXA42CW FTXA50CB FTXA50CS FTXA50CW","wall map purify app three sleep"],
  ["Daikin","Stylish","split","FTXA20CB FTXA20CS FTXA20CW FTXA25CB FTXA25CS FTXA25CW FTXA35CB FTXA35CS FTXA35CW FTXA42CB FTXA42CS FTXA42CW FTXA50CB FTXA50CS FTXA50CW","wall map purify app three sleep"],
  ["Daikin","Ururu Sarara","split","FTXZ25N FTXZ35N FTXZ50N","humidify dryTemp vent autoFilter move three"],
  ["Gree","Airy","in","GWH09AVCXB-K6DNA1B GWH12AVCXD-K6DNA1A GWH18AVDXE-K6DNA1A GWH24AVEXF-K6DNA1A","ion wash wifi seven sense quiet"],
  ["Gree","Airy","split","GWH09AVCXB-K6DNA1B/I GWH12AVCXD-K6DNA1A/I GWH18AVDXE-K6DNA1A/I GWH24AVEXF-K6DNA1A/I","arms five ion wifi seven sense"],
  ["Gree","Amber Prestige","split","GWH09YD-S6DBA2A GWH12YD-S6DBA2A GWH18YE-S6DBA2A GWH24YE-S6DBA2A","sense three frost seven wifi speed"],
  ["Gree","Clivia beżowy","in","GWH09AUCXB-K6DNA1A GWH12AUCXB-K6DNA1A GWH18AUDXD-K6DNA1A GWH24AUDXF-K6DNA1A","humidity uvIon wash wifi sense speed"],
  ["Gree","Clivia beżowy","split","GWH09AUCXB-K6DNA1A/I GWH12AUCXB-K6DNA1A/I GWH18AUDXD-K6DNA1A/I GWH24AUDXF-K6DNA1A/I","humidity uvIon wash wifi sense speed"],
  ["Gree","Clivia granatowy","in","GWH09AUCXB-K6DNA1A GWH12AUCXB-K6DNA1A GWH18AUDXD-K6DNA1A GWH24AUDXF-K6DNA1A","humidity uvIon wash wifi sense speed"],
  ["Gree","Clivia granatowy","split","GWH09AUCXB-K6DNA1A/GWH09AUCXB-K6DNA1A/O GWH12AUCXB-K6DNA1A/I GWH18AUDXD-K6DNA1A/I GWH24AUDXF-K6DNA1A/I","humidity uvIon wash wifi sense speed"],
  ["Gree","Clivia","split","GWH09AUCXB-K6DNA1A/GWH09AUCXB-K6DNA1A/O GWH12AUCXB-K6DNA1A/I GWH18AUDXD-K6DNA1A/I GWH24AUDXF-K6DNA1A/I","humidity uvIon wash wifi sense speed"],
  ["Gree","Clivia","in","GWH09AUCXB-K6DNA1A GWH09AUCXB-K6DNA1A/I GWH12AUCXB-K6DNA1A GWH12AUCXB-K6DNA1A/I GWH18AUDXD-K6DNA1A GWH24AUDXF-K6DNA1A","humidity uvIon wash wifi sense speed"],
  ["Gree","Console (przypodłogowy)","in","GEH09AA-K6DNA1F GEH12AA-K6DNA1A GEH18AA-K6DNA1E","updown daily wifi seven sense quiet"],
  ["Gree","Console (przypodłogowy)","split","GEH09AA-K6DNA1F GEH12AA-K6DNA1A GEH18AA-K6DNA1E","updown daily wifi seven sense quiet"],
  ["Gree","Cosmo","split","GWH09AWCXB-K6DNA4G GWH12AWCXD-K6DNA4D GWH18AWDXE-K6DNA4A GWH24AWEXF-K6DNA4A","three ion wash wifi sense sleep"],
  ["Gree","Cosmo","in","GWH09AWCXB-K6DNA4G GWH12AWCXD-K6DNA4D GWH18AWDXE-K6DNA4A GWH24AWEXF-K6DNA4A","three ion wash wifi sense sleep"],
  ["Gree","Fairy","in","GWH09AVCXB-K6DNA1B GWH12AVCXD-K6DNA1A GWH18AVDXE-K6DNA1A GWH24AVEXF-K6DNA1A","speed three wash wifi seven sense"],
  ["Gree","Fairy","split","GWH09AVCXB-K6DNA1B GWH12AVCXD-K6DNA1A GWH18AVDXE-K6DNA1A GWH24AVEXF-K6DNA1A","speed three wash wifi seven sense"],
  ["Gree","G-TIME","split","GWH09BCCXB-K6DNA1C GWH12BCCXD-K6DNA1F GWH18BCDXE-K6DNA1A GWH24BCEXH-K6DNA1B","smart three wash wifi sense quiet"],
  ["Gree","G-Time","in","GTM12I GTM18I GTM24I GWH09BCCXB-K6DNA1C","three wash wifi sense speed seven"],
  ["Gree","kanałowa","in","DFM09I DFM12I DFM18I DFM24I","sleep panel pump seven speed dryCoil"],
  ["Gree","kasetonowa 1-stronna","in","KFM09I-1+TD01 KFM12I-1+TD01 KFM18I-1+TD01 KFM20I-1+TD01","speed airDry swing daily pump remote"],
  ["Gree","kasetonowa 4-stronna","in","KFM12I KFM18I KFM24I","four start sleep frost pump sense"],
  ["Gree","przypodłogowo-sufitowa","in","FCFM09I FCFM12I FCFM18I FCFM24I","speed sense airDry swing sleep frost"],
  ["Gree","Pular Pro","split","GWH09AGC-K6DNA1F/I GWH09AGCXB-K6DNA4F/I GWH12AGC-K6DNA1F/I GWH12AGC-K6DNA4F/I GWH18AGD-K6DNA1E/I GWH18AGDXD-K6DNA4E/I GWH24AGE-K6DNA1A/I GWH24AGEXF-K6DNA4A/I","three ion wash wifi seven speed"],
  ["Gree","Pular Pro","in","GWH09AGC-K6DNA1F/I GWH09AGCXB-K6DNA4F GWH12AGC-K6DNA1F/I GWH12AGC-K6DNA4F GWH18AGD-K6DNA1F/I GWH18AGDXD-K6DNA4E GWH24AGE-K6DNA1F/I GWH24AGEXF-K6DNA4A","three ion wash wifi seven speed"],
  ["Gree","Pular","in","GWH07AGA-K6DNA1A GWH09AGAXB-K6DNA1B GWH12AGBXB-K6DNA1A GWH18AGD-K6DNA1D GWH24AGD-K6DNA1C","sense three wifi speed timer sleep"],
  ["Gree","Pular","split","GWH09AGAXB-K6DNA1B GWH12AGBXB-K6DNA1A GWH18AGD-K6DNA1D GWH24AGD-K6DNA1C","sense three frost wifi seven speed"],
  ["Gree","U-CROWN","split","GWH09UB-K6DNA4A","sense three airDry frost wifi speed"],
  ["Haier","Arctic Expert Plus","split","AS25XCHHRA-NR AS35XCHHRA-NR","presence uv wash app sense quiet"],
  ["Haier","Console Nordic","split","AF25S2SD1FA(H) AF35S2SD1FA(H) AF50S2SD1FA(H)","airDry sleep fast timer swing quiet"],
  ["Haier","Console","split","AF25S2SD1FA(H) AF35S2SD1FA(H) AF50S2SD1FA(H)","airDry sleep fast timer swing quiet"],
  ["Haier","Console","in","AF25S2SD1FA(H) AF35S2SD1FA(H) AF50S2SD1FA(H)","airDry sleep fast timer swing quiet"],
  ["Haier","Expert Plus","split","AS25XCAHRA AS25XCAHRA-MB AS35XCAHRA AS35XCAHRA-MB AS50XCAHRA AS50XCAHRA-MB","presence uv wash app ceiling quiet"],
  ["Haier","Expert","in","AS25XCAHRA AS25XCAHRA-MB AS35XCAHRA AS35XCAHRA-MB AS50XCAHRA AS50XCAHRA-MB","presence uv wash app ceiling quiet"],
  ["Haier","Flexis Plus","split","AS25S2SF1FA-BH AS25S2SF1FA-LW AS25S2SF1FA-S AS25S2SF1FA-WH AS35S2SF1FA-BH AS35S2SF1FA-LW AS35S2SF1FA-S AS35S2SF1FA-WH AS50S2SF1FA-BH AS50S2SF1FA-LW AS50S2SF1FA-WH AS71S2SF1FA-BH AS71S2SF1FA-WH","presence uv hotClean app three quiet"],
  ["Haier","Flexis","in","AS25S2SF1FA-BH AS25S2SF1FA-LW AS25S2SF1FA-S AS25S2SF1FA-WH AS35S2SF1FA-BH AS35S2SF1FA-LW AS35S2SF1FA-S AS35S2SF1FA-WH AS50S2SF1FA-BH AS50S2SF1FA-LW AS50S2SF1FA-WH AS71S2SF1FA-BH AS71S2SF1FA-WH","presence uv hotClean app three quiet"],
  ["Haier","Jade Plus","split","AS25S2SJ1FA-3 AS35S2SJ1FA-3 AS50S2SJ1FA-3","purify presence wash app quiet speed"],
  ["Haier","Jade","in","AS25S2SJ1FA-3 AS35S2SJ1FA-3 AS50S2SJ1FA-3","purify presence wash app quiet speed"],
  ["Haier","Nordic Expert Plus","split","AS25XCAHRA AS25XCAHRA-MB AS35XCAHRA AS35XCAHRA-MB AS50XCAHRA AS50XCAHRA-MB","presence uv wash app quiet ceiling"],
  ["Haier","Nordic Flexis Plus","split","AS25S2SF1FA-BH AS25S2SF1FA-LW AS25S2SF1FA-S AS25S2SF1FA-WH AS35S2SF1FA-BH AS35S2SF1FA-LW AS35S2SF1FA-S AS35S2SF1FA-WH AS50S2SF1FA-BH AS50S2SF1FA-LW AS50S2SF1FA-WH AS71S2SF1FA-BH AS71S2SF1FA-WH","presence uv hotClean app three quiet"],
  ["Haier","Pearl Neo Plus","split","AS25PBUHRA AS35PBUHRA AS50PCTHRA AS68PDTHRA","ceiling uv wash app hotClean quiet"],
  ["Haier","Pearl Neo","in","AS25PBUHRA AS35PBUHRA AS50PCTHRA AS68PDTHRA","ceiling uv wash app hotClean quiet"],
  ["Haier","Pearl Premium Plus","split","AS25PBPHRA-PRE AS35PBPHRA-PRE AS50PDPHRA-PRE AS71PEPHRA-PRE","uv sense wash app ceiling eco"],
  ["Haier","Pearl Premium","in","AS25PBPHRA-PRE AS35PBPHRA-PRE AS50PDPHRA-PRE AS71PEPHRA-PRE","uv sense wash app ceiling eco"],
  ["Haier","Quartz Plus","split","AS105PFAHRA","uv wash sense app three quiet"],
  ["Haier","Revive Plus","split","AS25RBAHRA-B AS25RBAHRA-PL AS35RBAHRA-B AS35RBAHRA-PL AS50RCBHRA-B AS50RCBHRA-PL AS68RDAHRA-B AS68RDAHRA-PL","ceiling wash app sense quiet speed"],
  ["Haier","Revive","in","AS25RBAHRA-B AS25RBAHRA-PL AS35RBAHRA-B AS35RBAHRA-PL AS50RCBHRA-B AS50RCBHRA-PL AS68RDAHRA-B AS68RDAHRA-PL","ceiling wash app sense quiet speed"],
  ["Haier","Serene Plus","split","AS25SBBHRA-MB AS25SBBHRA-MW AS35SBBHRA-MB AS35SBBHRA-MW AS50SDBHRA-MB AS50SDBHRA-MW AS71SEPHRA-MB AS71SEPHRA-MW","sense three wash app uv ceiling"],
  ["Haier","Serene","in","AS25SBBHRA-MB AS25SBBHRA-MW AS35SBBHRA-MB AS35SBBHRA-MW AS50SDBHRA-MB AS50SDBHRA-MW AS71SEPHRA-MB AS71SEPHRA-MW","sense three wash app uv ceiling"],
  ["LG","1-stronna","in","MT09R.NU1 MT11R.NU1","direct pump fast filter motor option"],
  ["LG","4-stronna","in","CT09F.NR0 CT12F.NR0 CT18F.NQ0 CT24F.NB0 MT06R.NR0 MT08R.NR0","four airDry motor week option pump"],
  ["LG","Artcool AI Mirror Soft Air","split","AA09SP.NS1 AA12SP.NS1 AA18SP.NS1","windSense gentle freeze app presence sleep"],
  ["LG","Artcool AI Mirror Soft Air","in","AA09SP.NS1 AA12SP.NS1 AA18SP.NS1","windSense gentle freeze app presence sleep"],
  ["LG","Artcool Gallery LCD","split","A09GA2N.EEU A12GA2N.EEU","photo ion wash app freeze quiet"],
  ["LG","Artcool Gallery LCD","in","A09GA2N.EEU A12GA2N.EEU","photo ion wash app freeze quiet"],
  ["LG","Artcool Gallery Photo","split","A09GA1.NSE A12GA1.NSE","photo ion wash app freeze daily"],
  ["LG","Artcool Gallery Photo","in","A09GA1.NSE A12GA1.NSE","photo ion wash app freeze daily"],
  ["LG","Artcool Mirror","in","AC09BK.NSJ AC12BK.NSJ AC18BK.NSK AC24BK.NSK AM07BK.NSJ","ion limit app dryCoil fast daily"],
  ["LG","Artcool Mirror","split","AC09BK.NSJ AC12BK.NSJ AC18BK.NSK AC24BK.NSK","ion limit app dryCoil fast daily"],
  ["LG","Deluxe","in","DM07RK.NSJ","comfort dryCoil app fast ion filter"],
  ["LG","Dualcool AI Deluxe Soft Air","split","H18S1DA.NS1 H24S1DA.NS1 P09SND.NS0 P12SND.NS0","gentle dryCoil app windSense allergy quiet"],
  ["LG","Dualcool AI Deluxe","in","H18S1DA.NS1 H24S1DA.NS1 P09SND.NS0 P12SND.NS0 PM07SND.NS0","gentle dryCoil app windSense allergy quiet"],
  ["LG","Dualcool AI Premium Soft Air","split","H09S1PA.NS1 H12S1PA.NS1","windSense gentle freeze app presence ion"],
  ["LG","Dualcool AI Premium","in","H09S1PA.NS1 H12S1PA.NS1","windSense gentle freeze app presence ion"],
  ["LG","Dualcool Standard 2 EZ","split","EZ09CYN.CSJ1 EZ12CYN.CSJ1 EZ18CYN.CSK1 EZ24CYN.CSK1","comfort wifi sleep dryCoil fast swing"],
  ["LG","Dualcool WZ","split","WZ09AWN.SNU1 WZ12AWN.SNU2 WZ18AWN.SNU1 WZ24AWN.SNU1","dryCoil app fast quiet daily filter"],
  ["LG","niski spręż","in","CL09F.N50 CL12F.N50 CL18F.N60 CL24F.N30","balance motor pump week option resume"],
  ["LG","średni spręż","in","CM18F.NA0 CM24F.NA0","balance motor pump week option resume"],
  ["LG","Standard 2","split","S09EC.NSJS S12EC.NSJS S18EC.NSKS S24EC.NSKS","fast dryCoil app filter quiet timer"],
  ["LG","Standard 2","in","MS07ET.NSAS S09EC.NSJS S12EC.NSJS S18EC.NSKS S24EC.NSKS","dryCoil app fast filter quiet timer"],
  ["Mitsubishi","Console (przypodłogowy)","in","MFZ-KT25VG MFZ-KT35VG MFZ-KT50VG MFZ-KT60VG","preset week swing option airDry auto"],
  ["Mitsubishi","Console (przypodłogowy)","split","MFZ-KT25VG MFZ-KT35VG MFZ-KT50VG MFZ-KT60VG","preset week swing option airDry auto"],
  ["Mitsubishi","Diamond","split","MSZ-LN25VG2 MSZ-LN35VG2 MSZ-LN50VG2 MSZ-LN60VG2","map twin plasma app quiet week"],
  ["Mitsubishi","Diamond","in","MSZ-LN18VG2B MSZ-LN18VG2R MSZ-LN18VG2V MSZ-LN18VG2W MSZ-LN25VG2B MSZ-LN25VG2R MSZ-LN25VG2V MSZ-LN25VG2W MSZ-LN35VG2B MSZ-LN35VG2R MSZ-LN35VG2V MSZ-LN35VG2W MSZ-LN50VG2B MSZ-LN50VG2R MSZ-LN50VG2V MSZ-LN50VG2W MSZ-LN60VG2B MSZ-LN60VG2R MSZ-LN60VG2V MSZ-LN60VG2W","map twin plasma app quiet week"],
  ["Mitsubishi","Kanałowa SEZ","split","SEZ-M25DA2 SEZ-M35DA2 SEZ-M50DA2 SEZ-M60DA2 SEZ-M71DA2","week resume option filter speeds balance"],
  ["Mitsubishi","Kanałowa SEZ","in","SEZ-M25DA2 SEZ-M35DA2 SEZ-M50DA2 SEZ-M60DA2 SEZ-M71DA2","week resume option filter speeds balance"],
  ["Mitsubishi","Kaseta 1-stronna MLZ","in","MLZ-KP25VF MLZ-KP35VF MLZ-KP50VF MLZ-KY20VG","three saveChill pump resume week option"],
  ["Mitsubishi","Kaseta 1-stronna MLZ","split","MLZ-KP25VF MLZ-KP35VF MLZ-KP50VF","three saveChill pump resume week option"],
  ["Mitsubishi","Kaseta 4-stronna SLZ","split","SLZ-M25FA2 SLZ-M35FA2 SLZ-M50FA2 SLZ-M60FA2","swing pump resume option filter motor"],
  ["Mitsubishi","Kaseta 4-stronna SLZ","in","SLZ-M15FA2 SLZ-M25FA2 SLZ-M35FA2 SLZ-M50FA2 SLZ-M60FA2","swing pump resume option filter motor"],
  ["Mitsubishi","MSZ-AP","split","MSZ-AP60VGK MSZ-AP71VGK","preset three week app saveChill filter"],
  ["Mitsubishi","MSZ-AP","in","MSZ-AP60VGK MSZ-AP71VGK","preset three week app saveChill filter"],
  ["Mitsubishi","MSZ-RZ R290","split","MSZ-RZ25VU MSZ-RZ35VU","presence preset saveChill week app smell"],
  ["Mitsubishi","Podłogowa SFZ","in","SFZ-M25VA SFZ-M35VA SFZ-M50VA SFZ-M60VA SFZ-M71VA","resume option balance speeds filter weekOpt"],
  ["Mitsubishi","Podłogowa SFZ","split","SFZ-M25VA SFZ-M35VA SFZ-M50VA SFZ-M60VA SFZ-M71VA","resume option balance speeds filter weekOpt"],
  ["Mitsubishi","Premium","in","MSZ-EF18VGKB MSZ-EF18VGKS MSZ-EF18VGKW MSZ-EF25VGKB MSZ-EF25VGKS MSZ-EF25VGKW MSZ-EF35VGKB MSZ-EF35VGKS MSZ-EF35VGKW MSZ-EF42VGKB MSZ-EF42VGKS MSZ-EF42VGKW MSZ-EF50VGKB MSZ-EF50VGKS MSZ-EF50VGKW","preset saveChill week app swing quiet"],
  ["Mitsubishi","Premium","split","MSZ-EF25VGK MSZ-EF35VGK MSZ-EF42VGK MSZ-EF50VGK","preset saveChill week app swing quiet"],
  ["Mitsubishi","Standard","in","MSZ-AY15VGK MSZ-AY20VGK MSZ-AY25VGK MSZ-AY35VGK MSZ-AY42VGK MSZ-AY50VGK","sleep preset week app airDry filter"],
  ["Mitsubishi","Standard","split","MSZ-AY15VGK MSZ-AY20VGK MSZ-AY25VGK MSZ-AY35VGK MSZ-AY42VGK MSZ-AY50VGK","sleep preset week app airDry filter"],
  ["Panasonic","BZ","split","CS-BZ25CKE CS-BZ35CKE CS-BZ50CKE CS-BZ60CKE","pm ceiling app quiet fast timer"],
  ["Panasonic","Console (przypodłogowy)","in","CS-MZ20CFEA CS-Z25CFEAW CS-Z35CFEAW CS-Z50CFEAW","purify updown quiet fast timer sleep"],
  ["Panasonic","Console (przypodłogowy)","split","CS-Z25CFEAW CS-Z35CFEAW CS-Z50CFEAW","purify updown quiet fast timer sleep"],
  ["Panasonic","Etherea Grafit","in","CS-XZ20CKEW-H CS-XZ25CKEW-H CS-XZ35CKEW-H CS-XZ42CKEW-H","purify wash ceiling app quiet smartEco"],
  ["Panasonic","Etherea Grafit","split","CS-XZ20CKEW-H CS-XZ25CKEW-H CS-XZ35CKEW-H CS-XZ42CKEW-H","purify wash ceiling app quiet smartEco"],
  ["Panasonic","Etherea","in","CS-XZ20CKEW CS-XZ25CKEW CS-XZ35CKEW CS-XZ50CKEW CS-Z20CKEW CS-Z25CKEW CS-Z35CKEW CS-Z42CKEW CS-Z50CKEW CS-Z71CKEW","purify wash ceiling app quiet smartEco"],
  ["Panasonic","Etherea","in","CS-MZ16CKE","purify wash ceiling app quiet motor"],
  ["Panasonic","Etherea","split","CS-XZ20CKEW CS-XZ25CKEW CS-XZ35CKEW CS-XZ50CKEW CS-Z20CKEW CS-Z25CKEW CS-Z35CKEW CS-Z42CKEW CS-Z50CKEW CS-Z71CKEW","purify wash ceiling app quiet smartEco"],
  ["Panasonic","kanałowy","in","CS-MZ20CD3EA CS-Z25CD3EAW CS-Z35CD3EAW CS-Z50CD3EAW CS-Z60CD3EAW","week pump panel option motor quiet"],
  ["Panasonic","kanałowy","split","CS-Z25CD3EAW CS-Z35CD3EAW CS-Z50CD3EAW CS-Z60CD3EAW","week pump panel option motor quiet"],
  ["Panasonic","kasetonowy 60x60","in","S-25PY3E S-36PY3E S-50PY3E S-60PY3E S-M20PY3E","purify splitVane pump option quiet four"],
  ["Panasonic","TZ","in","CS-TZ20CKEW CS-TZ25CKEW CS-TZ35CKEW CS-TZ42CKEW CS-TZ50CKEW CS-TZ60CKEW CS-TZ71CKEW","purify ceiling app quiet pm timer"],
  ["Panasonic","TZ","in","CS-MTZ16CKE","purify ceiling app quiet motor timer"],
  ["Panasonic","TZ","split","CS-TZ20CKEW CS-TZ25CKEW CS-TZ35CKEW CS-TZ42CKEW CS-TZ50CKEW CS-TZ60CKEW CS-TZ71CKEW","purify ceiling app quiet pm timer"],
  ["Panasonic","UZ","split","CS-UZ25CKE CS-UZ35CKE CS-UZ50CKE","ceiling app quiet filter timer motor"],
  ["Samsung","Avant S2","in","AR70F07C1ABNEU AR70F07C1AWNEU AR70F09C1ABNEU AR70F09C1AWNEU AR70F12C1ABNEU AR70F12C1AWNEU AR70F18C1AWNEU AR70F24C1AWNEU","still app triple smart voice fast"],
  ["Samsung","Avant S2","split","AR70F07C1ABNEU AR70F07C1AWNEU AR70F09C1ABNEU AR70F09C1AWNEU AR70F12C1ABNEU AR70F12C1AWNEU AR70F15C1AWNEU AR70F18C1AWNEU AR70F24C1AWNEU","still app triple smart freeze voice"],
  ["Samsung","Comfort S2","in","AR60F07C1AWNEU AR60F09C1AWNEU AR60F12C1AWNEU AR60F18C1AWNEU AR60F24C1AWNEU","still app sleep eco fast freeze"],
  ["Samsung","Comfort S2","split","AR60F09C1AWNEU AR60F12C1AWNEU AR60F18C1AWNEU AR60F24C1AWNEU","still app sleep eco fast freeze"],
  ["Samsung","Elite S2","split","AR70F09CAAWNEU AR70F12CAAWNEU","still smart presence app triple dryCoil"],
  ["Samsung","Elite S2","in","AR70F07CAAWNEU AR70F09CAAWNEU AR70F12CAAWNEU","still smart presence app triple dryCoil"],
  ["Samsung","Konsola","in","AJ026TNJDKG/EU AJ035TNJDKG/EU AJ052TNJDKG/EU","updown ion airDry timer motor washFilter"],
  ["Samsung","LSP","in","AJ026TNLPEG/EU AJ035TNLPEG/EU","speeds balance pump washFilter panelOpt option"],
  ["Samsung","Luzon S2","split","AR50F09C1BHNEU AR50F12C1BHNEU AR50F18C1BHNEU AR50F24C1BHNEU","boostAuto dryCoil daily app sleep filter"],
  ["Samsung","Luzon S2","in","AR50F07C1BHNEU AR50F09C1BHNEU AR50F12C1BHNEU AR50F18C1BHNEU AR50F24C1BHNEU","fast dryCoil daily app sleep filter"],
  ["Samsung","MSP","in","AJ052BNMDEG/EU","speeds balance resume washFilter pumpOpt option"],
  ["Samsung","Première+","in","AR70H07CAABNEU AR70H07CAAWNEU AR70H09CAABNEU AR70H09CAAWNEU AR70H12CAABNEU AR70H12CAAWNEU","still motion smart app wash filter"],
  ["Samsung","Première+","split","AR70H09CAABNEU AR70H09CAAWNEU AR70H12CAABNEU AR70H12CAAWNEU","still motion smart app wash filter"],
  ["Samsung","WindFree","in","AJ016TNNDKG/EU AJ020TNNDKG/EU AJ026TNNDKG/EU AJ035TNNDKG/EU AJ052TNNDKG/EU","still four motor pump filter splitVane"],
  ["Samsung","WindFree","in","AJ026TN1DKG/EU AJ035TN1DKG/EU","still swing pump filter quiet motor"],
  ["Toshiba","Console (przypodłogowy)","split","RAS-B10J2FVG-E1 RAS-B13J2FVG-E1 RAS-B18J2FVG-E1","updown floor preset airDry sleep frost"],
  ["Toshiba","Console (przypodłogowy)","in","RAS-B10J2FVG-E RAS-B13J2FVG-E RAS-B18J2FVG-E RAS-M07J2FVG-E","updown floor preset airDry sleep frost"],
  ["Toshiba","Daiseikai Drewniany","split","RAS-B10S4KVDG-E RAS-B13S4KVDG-E RAS-B18S4KVDG-E","move ceiling ion app eco quiet"],
  ["Toshiba","Daiseikai Drewniany","in","RAS-B10S4KVDG-E RAS-B13S4KVDG-E RAS-B18S4KVDG-E","move ceiling ion app eco quiet"],
  ["Toshiba","Daiseikai","split","RAS-B10S4KVPG-E RAS-B13S4KVPG-E RAS-B18S4KVPG-E","move ceiling ion app eco quiet"],
  ["Toshiba","Daiseikai","in","RAS-B10S4KVPG-E RAS-B13S4KVPG-E RAS-B18S4KVPG-E","move ceiling ion app eco quiet"],
  ["Toshiba","Haori","in","RAS-B10N4KVRG-E1 RAS-B13N4KVRG-E RAS-B16N4KVRG-E RAS-M07N4KVRG-E","ion dryCoil eco app speed swing"],
  ["Toshiba","Haori","split","RAS-B10N4KVRG-E2 RAS-B13N4KVRG-E1 RAS-B16N4KVRG-E1","ion dryCoil eco app speed swing"],
  ["Toshiba","kanałowy","in","RAS-M07U2DVG-E RAS-M10U2DVG-E RAS-M13U2DVG-E RAS-M16U2DVG-E RAS-M22U2DVG-E RAS-M24U2DVG-E","balance pump speed eco sleep quiet"],
  ["Toshiba","kasetonowy 1-stronny slim","in","RAS-M05G3YVG-E RAS-M07G3YVG-E RAS-M10G3YVG-E RAS-M13G3YVG-E RAS-M16G3YVG-E RAS-M18G3YVG-E RAS-M24G3YVG-E","pump option sleep frost preset quiet"],
  ["Toshiba","kasetonowy kompakt","in","RAS-M10S4MUVG-E RAS-M13S4MUVG-E RAS-M16S4MUVG-E","splitVane four pump option moveOpt panelOpt"],
  ["Toshiba","Seiya Classic","split","RAS-B05B2KVG-E2 RAS-B07B2KVG-E2 RAS-B10B2KVG-E2 RAS-B13B2KVG-E2 RAS-B16B2KVG-E2 RAS-B18B2KVG-E2 RAS-B24B2KVG-E2","dryCoil off option quiet filter motor"],
  ["Toshiba","Seiya Classic","in","RAS-B05B2KVG-E2 RAS-B07B2KVG-E2 RAS-B10B2KVG-E2 RAS-B13B2KVG-E2 RAS-B16B2KVG-E2 RAS-B18B2KVG-E2 RAS-B24B2KVG-E2","dryCoil off option quiet filter motor"],
  ["Toshiba","Seiya Plus","in","RAS-B05S4KVG-E RAS-B07S4KVG-E RAS-B10S4KVG-E RAS-B13S4KVG-E RAS-B16S4KVG-E RAS-B18S4KVG-E RAS-B24S4KVG-E","speed eco dryCoil app quiet pm"],
  ["Toshiba","Seiya Plus","split","RAS-B05S4KVG-E RAS-B07S4KVG-E RAS-B10S4KVG-E RAS-B13S4KVG-E RAS-B16S4KVG-E RAS-B18S4KVG-E RAS-B24S4KVG-E","speed eco dryCoil app quiet pm"],
  ["Toshiba","Shorai Curve","in","RAS-B07P2KVSG-E RAS-B07P2KVSGB-E RAS-B10P2KVSG-E RAS-B10P2KVSGB-E RAS-B13P2KVSG-E RAS-B13P2KVSGB-E RAS-B16P2KVSG-E RAS-B16P2KVSGB-E RAS-B18P2KVSG-E RAS-B18P2KVSGB-E RAS-B22P2KVSG-E RAS-B22P2KVSGB-E RAS-B24P2KVSG-E RAS-B24P2KVSGB-E RAS-M05P2KVSG-E RAS-M05P2KVSGB-E","ion app ceiling wash filter speed"],
  ["Toshiba","Shorai Curve","split","RAS-B07P2KVSG-E RAS-B07P2KVSGB-E RAS-B10P2KVSG-E RAS-B10P2KVSGB-E RAS-B13P2KVSG-E RAS-B13P2KVSGB-E RAS-B16P2KVSG-E RAS-B16P2KVSGB-E RAS-B18P2KVSG-E RAS-B18P2KVSGB-E RAS-B22P2KVSG-E RAS-B22P2KVSGB-E RAS-B24P2KVSG-E RAS-B24P2KVSGB-E","ion away eco app ceiling wash"],
  ["Viessmann","Vitoclima 230-S Grafit","in","IWAA230MGC027 IWAA230MGC035 IWAA230MGC051 IWAA230MGC065","sense speed sleep wifi three daily"],
  ["Viessmann","Vitoclima 230-S Grafit","split","ZK08290 ZK08291 ZK08292 ZK08293","speed five light app ion pm"],
  ["Viessmann","Vitoclima 230-S","in","IWAA230MGC027 IWAA230MGC035 IWAA230MGC051 IWAA230MGC065","sense speed sleep wifi three daily"],
  ["Viessmann","Vitoclima 230-S","split","ZK08286 ZK08287 ZK08288 ZK08289","speed five light app ion pm"],
  ["Viessmann","Vitoclima 300-S Kaseta","in","CF3028M3 CF3035M3 CF3053M3 CF3070M3","four airDry seven swing sleep daily"]
 ]
 const descriptions={
  "app": ["phone","Sterowanie|telefonem"],
  "wifi": ["wifi","Sterowanie|przez Wi-Fi"],
  "option": ["wifi","Wi-Fi|w opcji"],
  "voice": ["mic","Sterowanie|głosowe"],
  "purify": ["pure","Oczyszczanie|powietrza"],
  "wash": ["clean","Automatyczne|czyszczenie"],
  "dryCoil": ["coil","Osuszanie po|chłodzeniu"],
  "freeze": ["freeze","Czyszczenie|przez mrożenie"],
  "hotClean": ["heatclean","Czyszczenie|w 56°C"],
  "five": ["clean","Czyszczenie|w 5 etapach"],
  "airDry": ["dry","Osuszanie|powietrza"],
  "humidity": ["humidity","Kontrola|wilgotności"],
  "humidify": ["humidity","Nawilżanie|powietrza"],
  "dryTemp": ["dry","Osuszanie bez|wychładzania"],
  "motor": ["fan","Regulacja|siły nawiewu"],
  "speeds": ["fan","3 prędkości|nawiewu"],
  "seven": ["fan","7 prędkości|nawiewu"],
  "autoFan": ["fan","Automatyczna|siła nawiewu"],
  "eco": ["leaf","Tryb|oszczędny"],
  "limit": ["gauge","Ograniczenie|zużycia prądu"],
  "speed": ["boost","Tryb|Turbo"],
  "fast": ["boost","Szybkie|schładzanie"],
  "warm": ["heat","Szybkie|nagrzewanie"],
  "gentle": ["soft","Łagodny|nawiew"],
  "still": ["soft","Chłodzenie bez|podmuchu"],
  "comfort": ["comfort","Nawiew bez|przeciągu"],
  "ceiling": ["ceiling","Nawiew wzdłuż|sufitu"],
  "wall": ["ceiling","Nawiew wzdłuż|ściany lub sufitu"],
  "three": ["swing","Nawiew w pionie|i poziomie"],
  "swing": ["vertical","Nawiew|góra–dół"],
  "splitVane": ["blades","Niezależne|żaluzje"],
  "twin": ["blades","Dwie osobne|żaluzje"],
  "arms": ["diverge","Dwa kierunki|nawiewu"],
  "four": ["four","Nawiew na|cztery strony"],
  "round": ["round","Nawiew|360°"],
  "direct": ["target","Kierowanie|nawiewem"],
  "updown": ["updown","Nawiew górą|i dołem"],
  "floor": ["floor","Ciepło przy|podłodze"],
  "radiant": ["radiant","Ciepło przez|promieniowanie"],
  "start": ["heat","Ciepły nawiew|od startu"],
  "balance": ["duct","Dopasowanie|do kanałów"],
  "vent": ["air","Świeże|powietrze"],
  "quiet": ["quiet","Tryb|cichy"],
  "sleep": ["moon","Tryb|nocny"],
  "week": ["calendar","Plan na|tydzień"],
  "weekOpt": ["calendar","Plan na tydzień|w opcji"],
  "timer": ["clock","Ustawianie|godzin pracy"],
  "daily": ["clock","Plan na|24 godziny"],
  "off": ["clock","Wyłącznik|czasowy"],
  "move": ["person","Czujnik|ruchu"],
  "presence": ["person","Wykrywanie|obecności"],
  "moveOpt": ["person","Czujnik ruchu|w opcji"],
  "map": ["scan","Wykrywanie|ciepłych stref"],
  "motion": ["person","Nawiew reaguje|na ruch"],
  "sense": ["remote","Czujnik temp.|w pilocie"],
  "frost": ["therm","Utrzymanie|+8°C"],
  "away": ["home","Tryb na czas|wyjazdu"],
  "preset": ["bookmark","Pamięć|ustawień"],
  "auto": ["auto","Automatyczny|dobór trybu"],
  "smart": ["auto","Automatyczny|dobór ustawień"],
  "resume": ["power","Powrót po|zaniku prądu"],
  "filter": ["filter","Filtr|powietrza"],
  "washFilter": ["filter","Zmywalny|filtr powietrza"],
  "pm": ["filter","Filtr pyłu|PM2,5"],
  "smell": ["filter","Filtr usuwający|zapachy"],
  "plasma": ["plasma","Filtr|plazmowy"],
  "ion": ["ion","Jonizacja|powietrza"],
  "uv": ["uv","Lampa|UV-C"],
  "uvIon": ["uv","Lampa UV-C|i jonizacja"],
  "autoFilter": ["filter","Automatyczne|czyszczenie filtra"],
  "pump": ["pump","Pompka|skroplin"],
  "pumpOpt": ["pump","Pompka skroplin|w opcji"],
  "panel": ["panel","Panel|ścienny"],
  "panelOpt": ["panel","Panel ścienny|w opcji"],
  "remote": ["remote","Sterowanie|pilotem"],
  "photo": ["photo","Zdjęcia na|obudowie"],
  "light": ["light","Przyciemnianie|wyświetlacza"],
  "boostAuto": ["boost","Automatyczne|schładzanie"],
  "smartEco": ["leaf","Oszczędzanie|energii"],
  "saveChill": ["leaf","Oszczędne|chłodzenie"],
  "windSense": ["smart","Automatyczny|nawiew"],
  "triple": ["filter","Filtr drobnych|cząstek"],
  "allergy": ["filter","Filtr dla|alergików"]
 }
 // Załączniki PNG w podwójnej rozdzielczości do poczty, w tym klasycznego Outlooka.
 const icons={
  "phone": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz83M4uGIu7nL5+Hp9fLO6OPd7+zs9vT4/PtVnpvu9fX7/f30+vnS6uUigX3d7Ovh8e5mqKW72Nd3sq8ReHMzi4eZxcPl8/BElZHw+PZ5k8urAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADGElEQVRYw7VY6YKiMAwWBRF1xAy0nIoKiu6+//ttW4+R0tPp5qcln831Nclkopav1cwLwyAIQ2+2+pp8LovpcgMD2Syni4+QvIiqoya/YVwUGN/yBtFfIs8Wbz0nallelPFAyiLPyMF8bQE1I5dC+T4Wyj4nF4xmhlArcqsM72Kp7DC53tzEWD8kUEWskYLAhb7W78TC0y7Wyu6EINJcbgrQlLGRlA3AVIVFTMxjYzkRU+XuWgIqYgspEAS+HGsfW8kewVKMtoSsjC2lzCAQ+wtZYxE0JEKbimw8Jpwcx5YKYroA+MsjtYftSA4tj1cAcPnmR3DiPkq3EklHGRL5nMMa7pPzVipn7tNmmG6rkfMTqnWpzulAztWF/p6MgvBu6HxkZEV0qnocvZodjAydv/EXZHxtU1+Lk4FGha/6DH74LQK+iqiVrRisHdsZY4heHA0Zr9ERjasY7EqOOv7HDNYvj2H+8JtofIvBhEf46bUFoN1vwXYI7o+qJ+AwW7A4B+/h/v3vwfb3ECzG7h9qJOeq76tzov6fjCXuVMTUPxpd/6yivlOB5Yw8llDIwVjCv4SVhAQMM17bQCkFSx4kdLk8CCiRgpWwIT0TIKmXa4bRX8mF6ivDvdTS2CDwCWE0UrBuQF+M4DopWAMrUuS5PP49M+xVY4dtL8+anBS7BzdFMiWMhY5dx8i6ThQpeCNpG44Lk8+zP9S+P5o8I+EM9WApx/0qsECUZm8ax580OyrBCpJoJmCHND0YgWnNvPYtzbO2vzrwmekRBVOnhsURTQ1l0tqA0aRVlZMVGC0nVaFbgdFCV1KQBRijIDU5moPdyVFD26ZHd9rWPihmR/cHxelTp32Ek7Yi0iZGj7CuPXg8Jhej9kDTuNRPBqpNGhddS5UO+2JNS+W02XPRhq7/T4NMA+qudXc6VLgdd+ggVrgaxH4xIiLR2P/x8Coc+gOHY7XbgX/iBwCuVhFulySO1zf3xVLuaLFkuvLCRisvejl3yzjHa8K3BSbmF5jYfoHJtr3y1erXZ0vfgF/6Bp8tfZ/BfV9H68L3DyOaHoZMhacRAAAAAElFTkSuQmCC",
  "wifi": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/L5+EigX3p9fLO6ON3sq/d7+xElZHd7Ovu9fW72Nfs9vT4/PsReHMzi4f7/f30+vnS6uWIu7mZxcOqz81mqKVVnpvh8e7M4uHl8/Dw+Pb8hvkpAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADwUlEQVRYw61Y6RqqIBAty8o2Li6IS1ppmd33f7+LkgU4YHadnwrnY2bOrLOZWQ67xXy9tu31er7YHWa/y8baHrEkx621+Qlp7jTX3Wv49P009f1neHWbL858LN5+xa4FYXpCkpzSMGA/VvsRUAv2KDe8IFAuIXugs/gSasdeFfhnpJWzz563+kbZ5ZpBpWhAUga3Xg7anWn4OKNBOT9c7Aw8zsL4ekJfyemKsWXCYiqG6Gt5MFX15tpiN0UjJHWxvdRjXdAoubh4C6NtcXBCI+UUYBu2lzsai6G5EJo1WseXpoBPNxj/RT9JirHCt6WDH+hHeWBnqRjsCp+sS0I9L8s8j5Kyhs9cZbrtYOMnd++PJN49gZ0gKroClIwLBemFV8SAoishf+FAje2YZJ/7OaX5BzkjKtw5wJ/85mA1iooXVFaV9etqXJdV97VQjvvYeedoHChWz/klelMVulH+J1d8EeD922K+9IfwC/cIcl1053+J8rRVx1dXtFjEn1VFOl5FFX+ceODsYl5U51IOS1q7eImJpknrjUw8E+L5y/xCUJZcw9hM+pjrWooh6nAtBfO3hzLF7lGdJLWi9a1V4C66YNOmi4+WSauieC8qaMcHWkg/WlUTQU+rzYmpBEbjPhM6EbkSUwnMb/PaEQthSXLB5Tcgnryb5vAJH1nPhF0NA7pXeRUpClJ1yFTDGRcvWcKAk0/JTZWX77tRyRmYlZpEtGNBDlZK7vtcoVvC4e7QjZAF+xw/AR5RMJ7fD84BHj4ZbddKYLZYnt443JReH81n+RYCI/1IHv7bgNm43xEUcqj0VGW/C6BK2SAYIpU50CuCQDBITdmAJWUm9Gg5EPw6mwG5UJ8tRTCQGr1aoMn9KjUWhvYurl4BRekrmCq9rg1pdeHUYOW8srXaRURL1084aQOdZQ25FvDcf9OdbgJdTkFyxVP51PCv1jVqTQqSkqPKJ5IMfEBKcrTGNNjIYH9LLSg6V8SDR3hBkUsd6AhPTtdwN+oARViXJ+GM2CvCSnvQ80LHf1Psv9uDXuMiS8Mu2mTEyhiYK11LJQkLAw8hZrbcaP69vtkTpK21bXU2PcwxtaG9bs2Qx5s2dG9ukOXqAtYQsEFuHKqfm3hTmtem+Wnz1VDBWUuIibPKUDHtuNMMYimaaBD7jxHRhcb+n4dXcOi3Jxyrpx34Z0t7pBcMq4hplyQTr2/4YimcaLH07crL/2rl1TxuumXcxGtCYYHpqwtMf/wCs9326lerh9+Wvra69LV/W/p2zhXX0UPu+wcuzyFdTKeh8AAAAABJRU5ErkJggg==",
  "mic": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX2qz83L5+Hp9fLu9fUReHPO6OPd7+zs9vT4/PtElZG72Nd3sq/M4uH7/f30+vnS6uWZxcPd7Ovh8e5VnptmqKUzi4eIu7nl8/Dw+PZzFT0oAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADv0lEQVRYw61Y6YKiMAz2QkRnLOGSGwUEcd///Tal6HKkCC75N53ymaTJl2O1Gpff03atqoqiquvt6Xf1vRw2xzN05HzcHL5CWmv8cyv1nrbt+7b99FKLn2jruXg/e/zM9fyAdSTwPRf/sf+ZAbVFpSzvxki5eaigtp0IdUKtXPvKpHK1Ub39FGN3KkL57IP4CKfuPvodLbxf2Ue53i3QPii3AUgDNkmCFGAzhoUmemyy3NFUubuOYPlshvgWKDs51o3NkpsFRxrtCG7AZkrggkL7y5JgOYlpJo4EzaLQNjIbzVCvJTRpS4k3PQD8oe4mD/0tj4R8BYBevO00uJNqXfSWXEw6QrRdz2EpdS8SGsVZFgsNI+pW2g23E+18h+tlNOqYBtfNoR+hbeieNrLkWO/Pc45W0obuW/wFLpXbDlcl//d3zg2lVLu68I/fNCCzKMNv4/ZBjAcZddMG7c3R4JIhVOC3nWhI8KAgr7rw8/aYTd7AaL10T/BBQkartn/Fq0WzITrc+HTy8poFoqiuZRw2A4x5sG7cf/t/sJt4goPE/fPA8AkONV14S4B5NXkcwV8CzK557QzBEmABnLFnAmtIYtEnsGhIbRbskDBSIo3KcbCSSKsUTpjkHhH5+jiYTmSCh8m+hieVk6NgDpWjTwxbdZiYnMbyMbCcIjYb+ZYAqxp+flCJ/mjYvKLAlGGYRQ2PFY2GHXYsGl6LhlVKocC4S4xGw6yvciWsHTIuByPMrJ8zEooYTq++5ELzkE30GTOb22H31YrWsUmCEaEh7DAFTeth47a8bhMS8VNEUvHQ2FKkkTUlsqrreBnleVTWtb1qjM0o2thS6SSiQn844t1agm/s1P8i6/qJTHQ0kP98iGhZq9m4oD4ON/ZCdTA80SUUZNZNBrrLKRu4S4nYCfembsooSEaOlbCLR0ZUxXHFg9QRVldycpTRdib0id8mJbHQMRuhbWlBiV72hTFK+PorGiso8lLnlPpASme01MmLMFpWdKGKhLHxIixtD2rtssIQQEaROfJR6tUeSBuXN6DRTfixxkXaUk2pcIOWStbsTQdrNXuyNnQy2LWlmLRBngrWaZD5gwbfg/Vad9lQwSKTy4UPJ1zo6O8NFbJxJ+wnQDhl3OGDGPGiw3SaMohJRsQJmuEwvJk4vAqfvSWinE8O/cqCY/WyA/9qpwAstYpYdkmy8PpGLJa8hRZLU1de9qSVF1duuWXcwmvC1gLT7i8w7fkLzHrbK1+t/n639FX6S1/lu6Xv63Hb6+hPz/cX5pwhIX07+ZoAAAAASUVORK5CYII=",
  "pure": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXL5+EReHPp9fLO6OPd7+zs9vT4/Pt3sq+72Neqz83u9fWZxcOIu7nM4uEigX0zi4dVnptElZH7/f30+vnS6uXh8e7l8/Dw+PYqQwpqAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADuklEQVRYw61Y17aqMBC1IaIecZAOARSs9///7yagmDKhuJgnVNxryp46m3XL3245N03DMM35cvc3+102i+0BBDlsF5ufkOYW+7v7CF++H0W+/wofLvvGmo/F26/p34Iwim1B4igM6A/r/QioJVXKDe82KveQKmgtB0LtqFaBf7O1cvOpeushxq5MChXZPRJROHPV63dq4fNm98rt6YLVo9wC4BHbgyR+ACy6sKiJoT1YntRUvbu24Eb2CIlcMFZ6rLs9Su4ubHG0LQSxPVLiAAzcX+5oLIrmYmgLnY0OyfM001uKxHQD8A97N78cmXiVo40CgMS3lQVPTKvy2EquZ4i1khz2wLAuR04KHdpDpNsOd36t1zVPSeKxJ6IPAm/oGjUyZ85qELIrfb7oDV1z9QsCLLcvvDZlh9tuAXzrmwVYFp2ZjcKnSqeaD1ZboyGwNVYSQU+tnXYA+9ZjPvZCQcHO34/Ma7ZetfWHry5aDQl1fyaAefpa6ULTVOe6GlZUnGK212WmHcL87f4hhYd58NRRjJoQbHD3y6FltE3rx6RM0BBs6nIxoFLnXsuTtEWV7FzUNVEgmZOcFKnqbPKawpHg7PXrunaAWKY9Kt75mwpIzsdwoDMTuPx3mQ7r6nAvYE5zYUULhlh8ElSrKuWpzGUZX4h2NMkl/2eOIoobPJRpS0rZ15gGQhpVkXC+KG1NPDE1kr3jU2HhNEeCVRSo9FDVGJgBIyaCOjrn/Es6oUsZEliqMvbUKpGd3n2FUc1LETDBTAel2FsJcvl4q07U48np9hlBwUidZRfO8w3a8Vo4IphIjSvG/Xd289Q/l2KOvakhkValbMblRaFwpBBIu0N7uSwDNGPpJCW6Tvp9xhJdLkEdmdQZzboEycWxK5e6eNYUR6VsZ0XL1yR3hmZAU7aVhlIJxBCnPH1uNg1FaXUlXq67q8a71SlNmHgSmjOgnn2asDoefBlbeLIaeKVtxwPd4NLgMrRMGmfUHtAOLshIlV29hAsgkdtXoh+p1GEv/xaeVG6TWN/khj11DOXmPCI3cKSj3zjF1AE5/Y48lRw7ZNYQBmQWUDFBvY9qRI2dMgVJo7uyVCTNBpBfO7cJfKlQ1p2MS4OydyGW1h22iEU4Wpn1rMPKIoasiEXN9UvRvwwvhiyvZ0LOA5ZXdOk3Jlyrp134ZysDYKpTxLRHkonPN81hKZzosDT05OUPOnkx5aY7xk18JuQOmL58wPTHHzDra6/+tPr329HXkI++xm9H309w+XN0X/j+A9M3JKDeBnlLAAAAAElFTkSuQmCC",
  "clean": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3L5+Hp9fLO6OMReHPu9fXd7+zs9vT4/PvM4uGqz80zi4dVnpv7/f30+vnS6uVElZGIu7nh8e5mqKW72NeZxcPl8/B3sq/d7Ovw+Pbp5MwuAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAC/ElEQVRYw7VYibKiMBAUBRGvZAg3iuL93P//v01AfByDDG52qp71SqQrM93TSWYy+Ryb1cywbcuybWO22ky+j8V0uYVGbJfTxVdIhqNeF3n08Lw49rxHlAv1jWOMxVvP5Wt+FCesEUkc+fLBfD0CaiYXJaIjQ+MYyQU6MyLUSq7K9w6sNw6eXN6ckqxpS6iYDUQs4WxzsO4yw8uBDcbhIsAZWNwUIE8YKZIcYPoJS6YYMXJcZKr95VqCiNmIiAVYZj/WkY2Ko4AljrYEP2EjI/HBwuslRmNJNIGhTUfn+MoU4XQB8Gf4zRBjAaClN9OByzDWnQcpphDHbBUsJ6QUcJ4hX+dNua1IxQ8553uchHqic0qSLJVgAd4K85p/gU/obbaTYBzj4ODDr785QOqiswJLsSceOG+PBp8kqUyB7dBHPqzfFfNIYIECuzJ8afNKr4JSsaL+OJ2yagLKTdUgelhRMpwBxiIwXuWnNeW+BDv3tKhTZtkqf3pyO3FK2U3lKP9c1kPBorCLVpYnjsSp4HKX9fIZFeaxbIsMB7sV8lefbojzqXxtCwkhzVtQlkslmqEuCVt5ZgJBKH7ovlSR9mpNgCkNg2A+qcIKnm+BZCFmRCvZ5IMqC394rZGu6v9ghzAwk5J9DEEFvNGUBRp3763fPaRs7Y+NGd6zkk235hbnEj243pp02h2w3b7OYqWMn0aRnpV6gmsTzGrKLAwQkWUdE9u9eovfa7uUpRdMa5pUAm4UAr6Vxh6ThlbRjmindLCdiI2+JzV614Lkq9mvwVYEkiyoa47vraMw2Cpo5jjtMoCBlbZ9GrDtRXc/R9Isl+YObShatzryJnynbMLU48GTcjzQenDRe6TSetjTcQxd/58DsiJU39Fd66VC73VHXcRiXRexf7giCuza//XlFb30Wxqv1Xov/BPTAtA1itA7JNE8vikHS5GmwRJ15OWRRl5qcfqGcZrHhLUBptceYHrjB5jFtLd/tLr5buhrtYe+1ndD34rc+jh6iL6/hPUd9APpOkkAAAAASUVORK5CYII=",
  "coil": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXu9fXL5+EReHPp9fIzi4fO6OPd7+zs9vT4/Pt3sq+ZxcNElZGqz80igX1Vnpv7/f30+vnS6uXM4uG72Nfh8e6Iu7nl8/Dw+PYcwu6DAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAD10lEQVRYw61Y14KqMBC1oaK7wkDogmAB9f7//92EmkyCgMu8iXKceqYsFp/l97he7naattst18ffxfeyXx1OIMjpsNp/hbTU2evOI3x7XhR53jt8OOyJvpyK97OlrwVhdDYEOUdhQL/Y/kyAWlOlnPBuKOUeUgX19UioI9Uq8G5Gr9w8qt52jLGbHYWKjAGJKNxuM+h3auHzZgzK7emAPqDcCuBxNkbJ+QGw+oRFTQyN0fKkpva76wBOZEyQyAFt0491NybJ3YGDGu0AwdmYKOcANLW/nMlYFM1Roa0m21hbqojpHuAf9xOrETIcBQCUbxsdnu3XL9/sJB6RIfoGOezRKsVDURnW7SGm27FzPkFY2agg8IZuOyNfDOFiNxJbo0phy/EXBG1tM8XSiRG9BdDxmw5tFRGm1+T88EBvORoCgwe7fngtL5SPA/hpPeZ1j13TdPsDmPT8ldd4bQ8Ox4ZXqppfWIJ0uez2ePTmQNVUlwKH5aYsmcVFx3RVAQ5hWbtfKMqXAi0WvrooS1SvrAzE56krgSWVkeJHHIJ9SReYqUka24IknZHXpMfQsCSPA4ykamYkDfRFbahX8toJxnFiGZm0jqhs6BlOdGYCZ5xilyadE1OZig5sKGE8RmFxEAzWVhDRkRa5qlNKTEu4dC2jmssRWNOUfUueVjBtzLudffDxW2+atju+MHuZVlSGZIqq8ijfYjA109qim1IFBTMwDaWZkmktnKm+nB4RTTQMpmRaG7epQvYaA0NmKpmWyCTH/rMY8pmSaV9yYqXSnzIwnBoqpmVq4NrOcEtlqYGTFjEtqatSMj3GIWBJi8spl3nxpapsC/uDlZNU6JhpSamszGDUThcXukxBItNm5WtChia+XfuDIApSkCPPtCxpXTGnrMrqWKz2ihxXgwM2AiuUYBVtSw1FEl80M67yFZlZNRTc6tQc2wYgj2sqEQNQtzrUhHs6ScLZWJZDLqZG04TF8UDg2Sptmccz0tlo+qSyMpHHA3FwkZvwpbQzbjVzbVLVJld27eAijFTNQMFLmnNt3CrKCkP9rhup+GGvzkZBrJLPeEIrlfeVw54whtKcfYnDQVEH1MzSyq7igoahG6eYMCCrpekM/vV6qVya5T0DMgvo0Ixgi6b7Vu/ozi8VfVJwgcmSD0uFuO70ji6xz3g4s4vP6w5bxEZNVoQML2J/WBEd1dr/9fKqXPq1GdfqeRf+xUYDmOsUMe+RZObzTXVYCmc6LI09eXmjTl5MufmOcTOfCbkDpocPmN70A2Z57e0/rf5+d/TV8NFX++7o2wSXP0cPhe8/86gkM9GwvYQAAAAASUVORK5CYII=",
  "freeze": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3u9fUzi4cReHPL5+GIu7np9fLO6OPd7+zM4uG72NdElZGZxcPs9vT4/PtVnpt3sq/d7Ouqz837/f30+vnS6uVmqKXh8e7l8/Dw+Pa7JdP7AAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADP0lEQVRYw7WY5wKiMAyAHSDiakPZoLhF7/3f79ICQhmuy+WXAv3Ips1o9FrWy+nYskzTssbT5Xr0u8wniw1osllM5j+RxrZc7t/iRxhmWRg+4psvr9jjb3mrGS6L4mzPNNlncYQ3ZqsvUFNUyo+vrFeuMSpoTz9ELVGrKLywQbmEqN7sE2MNC1EZeyMZ4izjrd/RwvuFvZXL3Qf7jXITgNuefST7G8DkFQtNjNnHckdTh921AD9jX0jmg2kMs67sK7n6sOinLSDasy9lH4HZ7y9/kJWmgzS/jzZ5YeOR8+OgpT0xnQP8GTTG4dwZjgJAK98MG+7sNxhmiG20HHZjv8LYTU+35YDzxcE917CzexADQWgaOhswMuCc7yrYDv8EA4bOGv0Lom5tC1HAkKZgkiVhoqvdJYK6v9mQ9SjlpUy4iiZhiuUKlno96oVgP3s0RF3VPc63rKRVgiy25dzrPh3B6umxsDeCclGTJlnyJT2RDSuvzcHXPFb4JMfVqUZTrBR/5I3HKq/5UHxUx1oPw8XbROYBL2uooimWrCwusyXZlhdKiWFcur9ZlMrRuWCCK6c9aeVSdBnHm3kR5maJ2oWVmvsTpYYXMFctUzT0k1f+lFgWeOqhRA/BXLULvVOfHfWk45ZO08pJuswtHzhry2LVPBbtJBPli/mz8dSwY3XHO4p2PGVf20CnLE+HKoBtWBXaw6lToLDBPRP43bRJKlqgw4KKlXTX+GBgw2g1n1Ow9epEdZpdw6mve9vg1G5ESyxy3f/C4bpg1ilYsm3dcEQrAlNM2YeuWP3qtDQ2l7C8NDCtFddVe2DaWu3CRB87h13hlNTVlXGLXEl2B+cZnTqcVhfGkuYbdw3/ec2UPyWsCzPh9Y5APFPrKF7vFTDRPofl72GkZpIGgDQ1SJOWtJxIC520BdE2R9K2TfpBIf3U0X6ESbcHpBsX2i0V6WaPYhu6+j8bZBlQuq076aGC9rgjD2IZ1UHsH46Ift+x/+fDa++h3yQ8VtMe+EeGCUA1iqAdkhCPb4rBUkw0WPp05BV+NPKSytEN44jHhI0BZtgeYIbfDzDVtHd4tLr+behrtoe+5m9D3yq4zXH0u/D9BZOaJ0GXtHrOAAAAAElFTkSuQmCC",
  "heatclean": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXu9fXL5+EReHPp9fLO6OPd7+yZxcPs9vT4/Pt3sq8igX272NdVnpv7/f30+vnS6uXM4uEzi4dElZGqz83h8e6Iu7nl8/Dw+PZHTkwEAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADuUlEQVRYw61Y6ZqqMAx1ARGdsQ07AuKueN///W7LYktboDDk14x8PV9ykpymWSz67Xe/XlqWaVrWcr3/XUy37Wp3gJYddqvtJKSlTY/7t/gThkkShp/45tNf7OVYvJ8NORbFSYpaliZxRD5sfkZArYlTfnxFSrvGxEF7rQm1J15F4QV12iUk7m10gjUsApWgAUsInGUM8k4ifF/QoF3ePtgDzq0AbinSsvQGsOrDIiHGSNveJNRuunbgJ2iEJT6YRjfWFY2yqw87NdoOohSNtDQCU82XPxqLoPkqtNXoGOtIFTndAvzTO+2JWQAQ6s2w4a0F5ZxwJlWIbQiE3fT8cjHGom+3drnttcl/EDBHTgIf6EYzSIQIFr7LrbDh9Asirre9ovgGcszabtwpWC51fQRM32zgu+iM8bPBwvjUYiijYEfJ3xDsr0ZDJNJyZGfP/LcTBXPl6CP4+TIW8h+IOzio/HGEqMoo8QMpXNs09eq31fBJDhTVnwVmMdeFoUgnYc2H6lJdihpG/TlxcTn8B2qZ7FoMy5p+sSnPDKHgCae/U+cCR9GidhVlJH6hrL0YSw3hr5JMtx05S8G2lAtJqXPmjsfyeQ9KLr1AmdC4FI8dSFL9UoHlQZ1I6jc+e1I+qa4dQGrLjBVEXvPtleV6cr45DYo2XAoHMjOBr+xmjxXDC+VuUALcWSLIf88jj+eDQQRDEp87o5gSFFReNX41GcKstmsh2pMml/h/MsqKkrJHddJps4pZzqsMrEnJfhSO1e1dZu6OtDz7kLK12o2pcgxpcRYSvZXActZMtWNIJ5slmCmWWZcCDdQZuaVMCUx0jLHe3wElmBjmmeXoKJzq7U0VZx4nP09RunpUowITSiPn5CoQRbVHz6rSEIqWUx9H5qZTaeuiFdrpyHrckX3ovAPqdhIaXak+w7dT3eiCBDlcrk7tfum5NxsJEsXxxOJ0O+LMkTKZpizbPbdm56zBZFu8UB6MKpcrup4piLtQxKvOYeXlPaRpTDWfcVeddAm/guDVOScqJsfWJSyNB30TrOoXfjwQB5cp9h1cxJFqirGRShj2Jjlmd4yh4+3COdYakJ3MHbS8b0CmCU35Vh4yp290Z48KTweLv3vlRwX33Mk0sJ79zx36EKsz6jlD5g08xP7wRPRVz/7Jj1flo9+c8Vk974N/YZgAc60i5l2SzLy+qRZL8UyLJd2VV6i18qLOzbeMm3lNyC0wQ3GBGY5fYJbb3u7V6u+0pa8pLn3NaUvfJrn8Onooff8BntAi/e5G9FoAAAAASUVORK5CYII=",
  "dry": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz80ReHPL5+HM4uHu9fXp9fLO6OPd7+zs9vT4/Pszi4d3sq9Vnpu72Nfd7OsigX37/f30+vnS6uVElZHh8e6Iu7lmqKWZxcPl8/Dw+PZvu78PAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADl0lEQVRYw61Y55qqQAxVFBHdFUIZilQV233/97szKC4wyQB+5J8Kx9STslio5Xe/WhqGrhvGcrX/XXwvW213gI4cdtr2K6SlKV73LtEzCOI4CJ7RxRPfmMupeD8b/loYxUerI8c4CvkPm58JUCuulBedLVTOEVfQXI2E2nOtwuBkkXIKuHqbMcauDQ4VWwMSczhjPeh3buH1ZA3K6eqBOaCcBnA5WqPkeAHQVFjcxMgaLVduKu2uHXixNUFiD/Q1jXW2JsnZgx2OtoPwaE2UYwg67i9vMhZH8zA0bbKNb0uRmG4B/pEvMGUUAHr5tjbhSj6e2SVTZoi57jnsQj58s237ptLt0k23vcL5PseynYEgtA3dKIxMOFY2VAqbFn9BSNb2nWMpXSaqPoQ/fjOBrKJcGJkP5UcA5oejIaSeKlyOlQ5nWwg/H48FKoclI1I3aLy2BY/yWMqx3GJE7p48eDXVJclheTsrWKIKagTLt/uJomTCYffm00OZu+dXCLak+yvhMNZR01eEYFvTRUSXkeu3S9S2K4WdWs2JMV1Gj7bVpQosqHntAGhZild7HverqqALFA58ZgKP4J3hMuqIB2tOGCj5OGp3o0S050UeUVlxm0S9ES/2JTwJrqDLKLVLWeknT1sDK8w6p0hns17ONOE0cLBEzRUlhibAdCTNhPdLha99F0GLeaJhYMkQ62NoAgwxMx8mMQSN8FmFKFY4XRFM10UTYHJqMMRjdXhlcVk3NeSkdZBQpjhY2wCRtHI5pU0/yp0pmolykgtduIy9+Cyb4DNR6DIF8cRw36Du+GjWFCSTYwN2p0sKzQwdo+3sz0yCOLCcfdG21FCaABRoPVO1+WooUqvLmwYnVHSdcazxbnVyE3bfMa8HjU5PofmsacLSeHBvnFX7phrDtJ/xQBpc/M+EUVSoZorBRR6pWu02H9dU/kYqadhTTGV5kjHlsCePoWJIQXPsgf7LqaUYMiALQ21Zh7oiU/WALAJ6lKvdLp2eiXZnLiJGd3mpYLVudvloqpM9aigEq79UYOvO7c1ZZXZP71n5/nRnw+uOWMT6XcpPJDIs8zGLGL4iOlUHKnHwZVgbubwWt8p9EXSV+sTehC79OrFWs8Iv2MS1et6Ff7HWAeY6Rcx7JJn5fPM6LEUzHZbGnryCUScvodx8x7iZz4StA2bQP2AG0w+Y9bWXPq3+fnf01ftHX/27o28T3PY5eih8/wHJQCAtoxN4xAAAAABJRU5ErkJggg==",
  "humidity": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d9mqKXu9fUReHPL5+Hp9fLO6OPd7+wigX3d7Ovs9vRElZH4/PtVnpt3sq+ZxcOIu7nM4uGqz837/f30+vnS6uW72Nfh8e4zi4fl8/Dw+PbZ/0bdAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAD5ElEQVRYw61Y6ZqqMAx1Q0VnBsq+74J43//9bltkbQLoR37MN6PtmeT0JE2z283b7/24v1wk6XLZH++/u+/terj9kZH93Q7Xr5D2Mttuls7Lsnzfsl5OabJP5P2neD9nus12/FAZWeg7Nv3i/PMB1JE6ZToPBbSHQx2Ujyuh7tQr2yoU1AqLundeE+zpQqF8ZcF8Cnc5LfJOI3wWyqIVT5PIC84dCClDZZWFJSGHOSwaoqOsticNFafrRkxf+cB8k0gnHOuhfGQPk9xgtBuxQ+VDC20iwXyZKFZVoWgmhHaYiTFW1RiNFDjTKyH/UL9UaqhvPiETvZ1k8sRW6y4Dc3VcIfJpQliJkhyp3CJ0QTmW232G/ER9WzJzCMNAz3iQnkFx0pT+MDw80POgfhG7mCMsUJRgjrbCJn19k4k/RxhziTuI0mYRuavRxJ4lrOr0gdJmk5+OMQtZkzGEtPmd0aZmqGvnVq9mMU9YY4w2A6GtMElzqe7RGjZmfQw9MYfs3/Q/0JQcBZaxQ4ixFJWbKBH6c4Fy/kmOHcGVlwsHV6s2/kxjtGVInAdeE32U/Hr6aY1q1+J17Y+Ec2oF3AW1G5I/2jMRc16tgPJA7ZrkRAtGiaY3tAdN+ZLcaZJD/NedpIYE6a34avAEjlSyL+Tfs62JobpVf5YudUlHnH5R2V6AxOTr81ZYbVDaW7I5nFYWrbcQmNYeGQ0paN3QOuojUYBvMEmUmce2eQ2YEb/BOJY2+X58S0kQWNylIC87PD0HWMMFEzAgTMaY3gecTLEUnbG2jrNqKHKv0gWshrUKABOlkQqlYYrFDzQFpCGKNuqjRLB4nBEgWjGd6gkhIhantQbSSUx0WntcCEuvPGxNm+hiCapHCzusZOif6BkvQWJxZJksYvHa07EuXi1NcRTKtja4Rnq+WMNntAiZyGJTtoULJek9SHruU56mQa+eBLpQhKuOpZ7b5402KJet/typetqrTryEg26X5/bRVK5qJL1mA/gSFtqDfHAFCYW2vbhyuD0QG5caLFijFKmRxkVsqYbNz3LXMG6pxGaPr49nsGK02QPaUN5hB8CN5tVA510MHAMaZD3gV0k6uTf0lAsk0GcaZHagIdj9G/GwpYo5lHA2k9YdelQkzU7VCOKEWhy0f+cLjwrwueNFKmCRt/jcYQ8xsbPKBLgoW/EQw56IehK5LZAb5Tr4GD588HjVsyrPq0zH3k3go1/a8Fm97YN/d5II2WoUse2QZOPxTTNYcjYaLK0deVmrRl7Mue2GcRuPCQcDTGs6wLQ+H2DyaS8+Wv39bugrTYe+0ndD3/Zwh+PopeP7D5meI8boO3+KAAAAAElFTkSuQmCC",
  "fan": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX0ReHPu9fXL5+FmqKVVnpvd7Ovp9fLO6OOqz83d7+xElZHs9vS72Nf4/Pt3sq/M4uGZxcP7/f30+vnS6uXh8e6Iu7kzi4fl8/Dw+Pa4rn93AAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEUklEQVRYw61Y6XqqMBCtKK5tQ0Ig7EhQq73v/343ISzJkLj0c34pldNZzywfH/fl67BcbDa+v9ksloevj7/L1tt/Y0O+9972T0iLnXw9uhS/aVpVafpbXCL5ZLd4Fe9zLV7LiuqIDDlWRSb+sP58AWoplIqKM7LKuRAK7pZPQh2EVll6Qk45pUK99TPGrjYCqkIPpBJwm9VDvwsLf07ooZx+Irx7oJyH8eWInpLjBWPvHpYwsUBPy48w1e2uPY4q9IJUEfZXbqwzeknOEd7b0fY4O6IX5Zhh3+6v6B4WdaBFNjTPbSO9lmEQBCFrLYhnS0y3GP9zQMXBKKS1RAFjkG+rHf6xY+VhoEtsy5DdCjjsYse69iqxmBEX2sVMt4PL+a18P2yS7gsv5bfaFgTd0LXDyETaeEvG79J9zGboWuMvnNlrW75c6iEUphJL1Wd44rcdtlcRlTYm+oPQCoZSvBs5GmeOSAqwRn/Q2COAUIY/R4+ldjD5Lofh4Miq2nrI18jBhky8S01F7YqhU4RVU104OUz6f3JZLbFKx08LvOjdbxZlzQiJ+WDmmFZcpgmhLjJSIdgC98dT3egBoLIASOJklaxLXM+0cixrkV8yE0I6+U+mCa3za85tdnodJ1YwYKQrbqGGRLhODuMoZ6ruw4bO4il57RtrZdkZEytvCTQ+Zm0Hy28TfYQ5KFD8LWYmHAHFyqnCa4lxa0ivjUFGAeC2CK8EYVxAZvEpqYLYZDOpbpPXLes+5oCIDqLIdf9rtVfPcCRUD5BIg0NqRmApUvZXe6JTDCejf8qyz5fxdXqD1fAr0najFyY1fkFZr46ASAhI/47qqBHOjQmGAPl1AVAVlQSAfZoxbSYw30izGV9N+khLDRYG/7gSiWaClUZp3wWTrBsCMNPMK6RDMnhGKhKwGqTRXZ/NiLrsyzvpQ8uoUcXUBDNTo/vFjcJuPqSGROYOzWRqmEnbEcXY3HJipmyoaszuM5m0B9DLVRmxts4bAvO/uWplxEE0ZTmZhT6UuAagqop0hnJVY+3gzRYUuklBcFQp+XVQoGvIfSAa9ZVACgLk2Pmt1yZk+UCKA9XlPVpIIAkpcvRszYkLbq5pX4Fs8qb4SEvreKVoe+vq56jPrrEjkZ51YtuophrKrNUBEp9yeOx8PCaE1bZWd6cJ38x5LJ+x67wJO8eDGMx2NSAd23jgGlw4DFjr1mwcXFwjVQwZhLlmIH2kcgx7oPbmXGsd9hxjKBg5uxbS2D2mKeYYkJmRS5bmZh+QZUDno7uax5STEtXNa9f+tH24VMTDPlES60DgWCoc605sUmPuWojBuiMXMUtE24kfw9gxNM4XMeeK2DL3djgsw94ryyu9twpH9qXff+Na/d6F/2PlY/yuU8R7jyRvPt+ow1LxpsPSsyev9KmTl1Tufce4N58JtQNmCg+Y6esHzO7a6z6tfv3t6OvDo6//t6PvEFz9HP0ofP8BQ18miG9nyI8AAAAASUVORK5CYII=",
  "leaf": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/L5+GZxcMReHPu9fXp9fIigX3O6OO72Nfd7+xElZHd7Ovs9vT4/PvM4uGIu7lVnpszi4d3sq/7/f30+vnS6uXh8e5mqKWqz83l8/Dw+PbxjpNzAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEAElEQVRYw61Y15qqMBC2oaK7C6FLkWZBz/u/30lCgIQZEPyYC5WS3+lttRqn3/N2fTho2uGw3p5/V9/TcXP6Iwr9nTbHr5DWOjtuPcK35yWJ573Dh8Xu6Ou5eD97eiwIk6uh0DUJA/pg/zMDakuZssK7gdI9pAzq24lQZ8pV4N2MQbp5lL39FGF3BwqVGB8ooXCH3Ue9UwmfN+Mj3Z4W0T8wtyHkcTUm0fVByGYMi4oYGpPpSUUdVteJWIkxgxKLaLthrLsxi+4WOeFoJxJcjZl0DYiG68uajUXRLAxtM1NGNxaSIjY9EvJvDlRpmqWwAiE9f9vp5DkDy3ZM03RaD9F3PYU9ZkD5JidXXD9UdztPV35cOqaguDOCLOh+opCuXQgghph2obCX8hcJblOQooan6JLRz0sb9QHp8ptOkhlIZk5Zsun3q33qEb3N0SSYjlRkXO8v+tPu3gjIT6sxbyKSXzZ6uqhgXqO1I7GGNXbJHYgkwDIpV1qkLqrr4RzWGs/0q4v6JyqYEZK1UP99xM8BTzjYvTbBcUD9F+HnTpViT3tg1ARHni5QKSthPHtAl6oBmJwbnhMRJ4trZUXpkDZffTCP57U/AsMy5doqLiPBrjgtC1DyR3smYkG+OFaJCNdyqoQTJ4vsaMKAyYfJ6EC23KgTrZQDXSSiMw3yEBPBad50FSwzFxe5lM8aC2ypy777YL6kj6yFdblN7O4dRz31pm57AIHJDBU1Fy0zNVYm3Y/UYx7NtxCsknXbHHJ9BSumFxUE04CbKRJQuxbssG8qjmX3A4BVKQ0BUySgwvkQi3OfQjAgpivZzDCYBQXWa4j7EZ2pYMwF6niQ/S5W3unAoGsoYlaiEqk+XPYjU7gGdFqfq0k6BuPBAS5bOy0Mp1yqrzwGpXjoPLEvJQ8nGOiZLEOGYPEQAaHLAh2moFRS2otn7RjGbgEaNZaCkOTot3KiWDxBAcbq5AjTdtkkMxvD4kEKNCbSNiwozIscV+jLdxH7ODEAqwsKUupyHnncKwoXJkhEyKbUIUWYmcCJMKyXmjxgEUbag7a7cHK7k8h91feR4tC2B0jjkrYNBtNaVGW2nVWRuIlV0rZxwVqqnKOYCBVoKe1aKtjscazcSMs+no8XeKnZA20ox6qzcmznLWBRDhT4m8RYr0GurS9n+PhCKR6bFffKfNK17hBrwvx0xIeKuqSVc8ao3lAhjTvRgFeOCdkbd9ggljQVYB4WHMS6ETHCvXJsGN4MD69jZkOVjw792oJj9bID/2qnEbLUKmLZJcnC65t6sRQutFiauvLyJq28GHPLLeMWXhNKC0yvv8D05i8w+bZ3eLX6+93SV+svfbXvlr6NceV19Cfz/QcRIyPllG4aLQAAAABJRU5ErkJggg==",
  "gauge": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX2qz83d7OvL5+Hp9fLO6ONmqKXd7+zs9vT4/Pvu9fUzi4f7/f30+vnS6uVElZHh8e6ZxcPl8/B3sq8ReHO72NfM4uGIu7lVnpvw+Pb41kJQAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADFUlEQVRYw62Y53qrMAyGQwJhZNhKYhNGBhlN23P/93dMBhgjwHb5frbhfSxrWNJk0q/VYub4vuf5vjNbrCb2CqbRGhpaR9PAiuSE5efsnNw4T1POb8mZlX8JHVPeci4+i5M0Iw1laRKLf8yXBqiZOBRLTgTVKREHDGeaqIU4VcyPpFNHLo431zHW9QUqJQNKBc53B+9dWHg5kkEdLwzCgcNNAc4Z0VJ2Bpj2sYSJCdHWRZjafV0RsJQYKGXgud2sEzHSiUGE0yKIM2KoLAYPvy9mzBI0htGmxja+LUV8GgD8G/gs7/ACgBJvbgiXAVZBi7wjQkJXubDzAGtLKT3gtHMz3BbDl7+jMu27KL5lJ8iGzgeNJOQq0wpKC9nQuVS/INbIbZm2oXQjZX0MdX0LQSuLJFoTRjiEVY2GWC+mapoCIzEsqxvjxJCmwvjn1gJgR91Y/dBU2JHB61F1emtYIbutoqkwkoDzvv5Tf6xu27QW7PRyQdB7/S3Yi0ZVmHBB8CwXiRHsQ1NgybN4RL1BJsN29/1TGwzGn3VtDZkmbENlKbAM1qJnAoZk9QOB5Q0WPSjfMHBFwWgXn0edxvLJ7jLra9sqRAuR5O3734sf54gD8l2t1keJSHYHbihs1+nNDt1E2PpIYlrBuKi3o8I8JMysYKkINAPY7n4dgBmYKYL2Otadle/TvgrFBwbTDw0ZJuL3joRGV9D2w1r17BW0WDpZwcp0whLdClYmOlaCbGDPEoQVRxvYqzgiZftHVJi8qkb0HQX5F6U/BOs16rKNPCj576FKofuhioHt4RftgqQHpf+p0+9GQ41HWFOfR3igPdBS1R4YNC49WT43bam6VbdUjWZve9hoqva43OzJbWgZTLr6xGLZhi6xBtkK1miQS4dm9mYqrbvGUNEjZajQGXd6BmJl3CkHsdSO1R7E/jAiMmzstx5e0aHfG3GsHnfgn7ieoRd6VhHjLklGXt+8FkvJSIsl3ZUX11p5lYcbbxk38ppQWmBydYHJzReYz21v92p1Zbf09dSlr2e39P04V15HD7nvP6sPHINaVOguAAAAAElFTkSuQmCC",
  "boost": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXu9fXL5+EigX3p9fJVnpvO6OMReHNElZHd7+zs9vSqz834/Pt3sq+Iu7mZxcPM4uEzi4f7/f30+vnS6uW72Nfh8e7l8/Dw+PaJcGiRAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAD9klEQVRYw61Y6YKyOgx1Q0VnxELZd0FF7/u/3+0C2IQygp/5pdAecrI1zWLxt/we18vdzjB2u+X6+Lv4XParw4kAOR1W+4+Qlibf7t6Tp++nqe8/k7vLn5jLuXg/W7YtTNLcApKnSchebH9mQK2ZUm5ys7RyS5iC5noi1JFpFfpXa1SuPlNvO4XsZsegUuuNpAxut3lrd8bwcbXeyvXhEvONcitC7rk1SfI7Iau/sBjFxJosD0Z13FwH4qbWDEldYmzGsW7WLLm55KBHO5Awt2ZKHhJDby93NhZDc3Voq9kcW6Yan+4J+W90A2Uy7gVCULxtTPLQLq3KwDsL8YKyGokQc4MMdtcss50WqBOvsDXL7jDcjjrjV/FZI3Glc4JKdDskSYNue1QHjhPUUfc/oEOiW6V+kRDndib3RkHWE7OzoH2Y4awPyau+mQRnUSFNVCIlaCmNWKDlPjH7Gk1C9FJQjF5QTfOCk1TRhpD89BbzNVi1rer50sWuNWh+Z7U9ca9Djupqxs3DroFMry6Rh+oS1bALX+tYo2CW5fAVF7ApIcvW/CAp7QhjDcAEWmTDFDUlS2h+HqoxD466D6jgxZoGdaYsUl2wF+UCsMzaj1KmYE07F5YKbkRb9TPIcyVqYoooCXNwsB4N2JODiR8e9CevayeSI8Xqlx9QrAuFSvGTB0ijJig5sZ6JuNhi2UsLlNX1y1QZtppLNqxgqMWHqto3TjZMst6J3B4UFKIjS/IE2aQcq6kNIF6gWEtYsi/JEyVSNVa8PRCAFUqTJwvbHUhMtj4aU4x/yFOIRdCfPqu3AIxKq9LA87xCExVSa+qw17EoxBSCGWqYVTKDZZlpxqJCvo4LaJKUBRoAa+QGHZgSFS1YCddwMEAzkx7S0FSjoqV5gUE9sFk2DHqubxxFmnTQgIHQyAZ1qmeFy5IEa2BogKBtNDFbdUdcpTl0Khi0IJ1sjQJFB1Zo4s6G6QQTva8ZMPWl+6xB1kco0WEJqlH2dkeVxmYU4osSBItjoXfaeXiCCGcVuDiusAeCIZ2zhn6A7b8aHCgRtKrwirBajJ+iui0PFHjUFRq3WdXlMqhLBYyi9qiDhzD/4Nl+38qKdXR4CMP2wBGU3koM3du3B7BxodF5okRU07igluoyFeyibalQsxdPw4r1zR5qQ2npTBC1qbwqimkb5DkCGmTu0PxzLNS6j1wqJgq6VIxfdyaRRNcdfhFLP8MaXsT+4Yro6q79H19etZd+44vX6u9e+BcbY6YX/hhFfHdI8uXxjRwsJV8aLE0defmTRl5cue8N4748JlQGmD4eYPrzB5hi2js+Wv39bOhr4KGv8dnQt3OuOo5+577/Aa5EJoMpGHBpAAAAAElFTkSuQmCC",
  "heat": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d9ElZHL5+Hp9fLO6OPd7+wReHPs9vT4/Pvu9fXM4uEzi4d3sq9Vnpu72Nf7/f30+vnS6uWqz83h8e4igX3d7OuIu7lmqKXl8/CZxcPw+PbnGmL1AAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADUklEQVRYw61Y2baqMAwVBBH1CKGMTkdx9v7//91WEBpIkXLYb5CVrGbaTTOZdONnOTUcx7Ydx5gufybDMTcXa0BYL8z5IEuGK9RZHj/DME3D8BnnTPxxDV17qxlXi+I08xCyNI64YLbSMDXlh2LxySNxivkB3WlPU0t+qig8ekocQ368WR9nLYebSr0vSLk5x/oad+7h5eh9xfHCwP1yOBMgz7xeyHIAs8sWdzH2euPCXVWHawEs9TSQMrAtta2Tp4UTgwVtbQFR5mkii8Cm48W0bXFrjLJmavtYekrkdA7wzxuEFKBRb5YLF28gLuBajYDl3mDkuNyWreDvd/v6YxsEW4WoTILs6Kzp5K/v++fqK/D9nUJUOjqT+AuiY9vYTjZW62NR0fUR1PzmQquLdlzl9/NxRvpIVCAEt+JoiFpBFfoPpL+hRQUiWFURC9spSnz/Wn3cUZyQ6HO02adeGcGGIk4ohHdaVEaNQXGpGiSHHWTPbvxjT4tKxGCU4T8pjNWF1jLWblG38DKiyvrq+wlKx4sW1SmYv+mC8lI4FqCzbGlR7af55kSKqvdyyDeJfBYkkvIpeG0NBCcK9TrId7mysKhuUFjzmQkYcTChfkDqW1IkgYHFCSOnw1+rv5A6EiEiWvImJ+L/QjFuWQ6o9Me82Q14tgWtNg+62rzAk5etQzTmr5olCAKq0umQxh5yX4uyutKiljGbKDNUVi9UVglV/eUtZVPGNih7ezn8G0VdlMYIN7dqjsCiPjHrIJxbtzGiNLAvj55uitKgilZwDKL8Oy1qFS3VTg9ZX3hW6z9Iyvi0E9XoW6R/kOOERc1GJykokDtI6NdRCxS9+aYgkhxvidxCD1kfi5rkaKpoo9LYXOXDvGhjBW3TF4rOFCRdKIqrTnsadTsuYU18LmF6PNBDNR7Qg4seqsGFHKk0UY9U1LCnezCXHkNvh6AXDjd5DF3RA7K4P3phRw/IIqGZxPL9kChGd/lRce5pLTkrHhXjPnfEQywd6yH2hycio579gx+v5KPfHvFZPe6Df2LZmlnoWEWMuyQZeX1TLJbikRZLfVdeYa+VlzjceMu4kdeE0gIzbC4wQ/0F5nvbq16t/gxb+trNpa89bOn7Sa68jv6Wvv+oQh41xcDpaQAAAABJRU5ErkJggg==",
  "soft": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/L5+EReHPd7Ovu9fXp9fLO6OMigX3d7+yqz83s9vT4/PtVnpvM4uGZxcOIu7lmqKVElZEzi4f7/f30+vnS6uV3sq+72Nfh8e7l8/Dw+PYu+BxNAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADh0lEQVRYw7VY6bqqMAx0Q0Q91kDZhbKooPf93+8WBC1tkcLh5J/wMTbLTNIsFt/t57Be6rqm6fpyffhZTLfdan+Cjp32q90kpKVRfW7e/afjhKHjPP27WT0xlmPxjlv6meuHF9SxS+i79MX2OAJqTQ9l+jcktZtPD2isFaEO9FSuc0W9dnXo8bYqzm50ChWiAQspnL4ZjDv18HFFg3Z9mGAMHG4FcL8gJbvcAVbfsKiLPlK2B3W1P1x7MEM0wkITtE0/1g2NspsJeznaHtwLGmkXFzR5vMzRWBTNlKGtRvvYeCrJ6Q7gH5pkIQBXbxsDHmiiPcDYcAG7o8l275bbYVLwmSSwjm6nO/lydMvoF7jX34BdXfjomwE8i+wyIAkpsSKaA8Zbo8HtIiXZuTEvCpTQXDi+I+awUKl1Zs0qsMrRtm29mkzESBeqtsKWIjBPrya8muqS1bDo9XlekLIMkqhBthIRLvDO0eeXD8sm/B9SxvWn6cexssHj4Owgr57GDEWNl5dM+G36adaNkZ02zkakeYGDJqyWzaZgV8sFq9RxIaYPR+9keHnmvYOax4j1c1Vr4rBUx5GYlTzg8lnp2glUaIkTr1MvUckTFE50ZgJTscxjkuaeRT2NklLy2oQNFQy5+NhxjO1xQnSgJBc7ZVxkLZuIKj1pBta0ZJ98NeadQCuyEz1p2eodYtJIZ0LevEBNOXQejLSJT4sizdqSyiQRx2lOeDCtU2b4dRRi8xWRxTxU9RR3upQmAbMCaQjzBH+Y2cSCB+PdzFNbog9NqWaV89H7JxmImdyIJ9LpzP1rBSaWhrSECZdkL8GS0lirjneYtP5ZWRLLi/YwppfbuJ9kFZ2kRC+L7EVpdTbVRBclyC6sTnDU6F5LkCCOxVDa+tikibLdFgEr0Ja01wWFKNtCQ6mVwm70MOvrdVUliw1FbHUpG3XcuG2lsSjiQqvjm7BXIhmna6lMAtqaSdqGQtKEu+OBLDpY0pwo80vJeMANLj29jh9BskA6uAgjVQ87P3iUT7hvpJIMez30pLNMQoL427A3xxh6/JsBuUrofKP7rJeKea871UUsRDNdxH5xRTRl1/7Jl1fppV+b8Vo974V/sdFGZuHLKmLeJcnM65vXYsmfabGkuvJylFZe1eHmW8bNvCZkFpgOv8B0xi8w621v/2r1Z9rSV+OXvtq0pW+bXHYdPZS+/0neIvfAYYNGAAAAAElFTkSuQmCC",
  "comfort": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz83L5+Hp9fLO6OPd7+zu9fXM4uHs9vQReHP4/PtElZF3sq8igX37/f30+vnS6uWZxcO72Nfh8e5mqKVVnpvd7OuIu7nl8/Azi4fw+PaQZdhdAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADb0lEQVRYw61Y2WKqMBB1ARG1pmPYFxdQ1N7//7+bgNAkTNjKvDVtD7OeWRaLbvnar5eWZZqWtVzvvxbTZbvaHUGS4261nYS0tPm/05v3dpwwdJy3d6P8xV6OxTts2L+5XhgTSeLQc9kvNocRUGumFPWuBJWrxxS01wOh9kwr17kQrVwcpt5miLGGxaBC0iMhg7OMXr8zC+8X0iuXOwW7R7kVwC0mgyS+Aay6sJiJHhksd2aq3l07oCEZISEF09BjXckouVLY4Wg7cGMyUmIXTNxfdDQWQ6MY2mq0jR9LkZhuAf6RSRICKPlm2HAnE+UOtqE47EYmy01Ot/0k5wtBEA3dTDeyMnQj8Be4l7+AXVz45TcbQvInccBuOBrc5tk/aSV/6tFcODQec5rX83eHnFNfq9qmzlfaeCz47pYo03iNQtVUlyKHnXvQvh84mgfLj/uFotT7LHslHWjXKgRbwf098iw4WqYJwbakixFMnXK/+bidq5ITxyQZN/WFx5Pz2hHGlCUPd4IWKBzZzARUfGsHIJet+mFo6GcoGIwwJPLBUiPJhT94sIcnTkR7VuSeYkV3cr3YjwEegTVL2XefZpKbtGBvlraWUJiYz7K0xE97wRzGtwqYLrkaP+W6RONg5oA0e4jJdUoDTZcyB4H5DOynCtAj+SkyXwc2wMwyuSIOWnyIKB/mMx/N1aTK1KSJbo6D6VMjCRSwV6VWybk+mhodSRsFAhgzM6pSJDijPMSTtquczvVrxouAf6iov1ig5aQr9BfX49RozJx0ahSK6uCqha6loFyl6LwuBB+joZKC9OSoGsMxouenIlKcHLW03fo+j2mUZmWCBDhtaxtKCyyIOhpe1VDkVidI1IpZHrUYSWl1chMWJBMSrcIq9HNC3YTF8UCub7lpJh1zQjMeSIOLvi1FXXNCM7hII5WWhaqSTE9BkGeVuS90pBoy7BWSadWcEGDD3oAx9CnV/Yd8H8IYehgxIGfqVMDNPqMDMg9o3NtTglY54KN771LBwXzdi7JU9K47z7Na2r8vrXWHL2LdEfV1L+1F7A8rIsXW/snLK7r0mzOu1fMu/AvDBJjrFDHvkWTm8011WPJmOiwNPXk5g05eXLn5jnEznwmFA6ajHjCd8QfM8tqrP61+TTv6murR15x29K2DK56j+8L3Hyc7Hv+9Qyt7AAAAAElFTkSuQmCC",
  "ceiling": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3L5+Hp9fLd7OvO6OPd7+zu9fXs9vT4/Puqz81ElZEReHO72Nd3sq/7/f30+vnS6uVmqKWZxcPM4uEzi4fh8e6Iu7lVnpvl8/Dw+PaUaD8GAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADbklEQVRYw61Y27aqMAwUFQHd2xquRRFQQcXz//93WkBtobSUTR5xOSuTy6TJYiG3393KsCzTtCxjtftdTDd7ud0DZ/vt0p6EZDj07941evl+HPv+K7p69Itj6OL9bMjfwig+Is6OcRSSHzY/GlAr4pQXXZDQLhFx0FmNhNoRr0I/R4OW+8S9zRiya4tAxUhhMYGz1sq4E4aPHCktf3jgKJxbAlyPaJQdrwBLGRahGKHR9iBUh8O1BS9GGhZ7YK6HsS5Iyy4ebMVoWwiPSNOOIZjieHnaWATNE6EttTm2TAU5tQH+oUkWA3Tqbe3AA020BzjrTsCuaLJd+XLbfYJf3N3Rdi8+SWCJbt4kg4OWBW+iG0a/IMz/ApaH8NU3Bz5dNIUmQj44H42GEP3RQvj5RMzX+mfZ/+S/o2aDl2tAYffg9uByD5qhauhoGEInEvhz2v0agdGGX6spgzPN47PXok7DUjP8ZY1266XAruUi0kxdcKdod9zhuaw1cZRU47TIbq1VdcXyafBrXdvDCE1Mk3O//l1OJWFP3kzgqXkl4m7iiHqwJoKhFJ/0LMbKOkK0I02uin/acMpOZdBadhBUR0Sa3YDXiLo6F8yXGqtXty9StpaqMWkduAHzoeqnskmnpQQrqBdBl3WCkQjMlJcZpiRPXAMIyr+ZUqYKjMan6vhaFWgATE6zdqwc1WTqmPUdw2V6aiztg0lLI2CmRo2U3ZmiTXqlIS3aig92JmsnWrSydqKJO2NeeQY9o+0ka/Q72zSB2yBkhThmtNElEkRZufg7RyjnYPChRiVoWByfB7ZeK+Ec6YrjgGzjG6f0dCYdJFitbAsHCn66XIjr4n3KZ7otGHWn4nlr8/Zt56qXPPGo6wzhRKSkPelAQ0OYex7gbxWVvD5KSX6eB/zDJWmrielufFeR/D5cOk+qNC0Drk9woiTJPKnYx55gnriHrj4KHHMEz9BeiZwa2oV8+WQcYx7IrPxkVfJu7UK1CWy4/aS/N7nfZ0Cq3J9s+VLxqRH3qblUiNYdqhnnJEv11x26iHUzivHERewPK6InWvsnL6/Cpd+cca2ed+FfrE2AuU4R8x5JZj7fNIelaKbD0tiTlz/q5EWdm+8YN/OZkDlg+t0Dpq9/wKyvvcOn1d9pR1+ze/Q1px1938llz9Gq9P0HElggKZmyloEAAAAASUVORK5CYII=",
  "swing": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAb1BMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX1mqKXL5+Hp9fLO6OPd7+zs9vT4/Pv7/f30+vnS6uXh8e7d7Ot3sq+ZxcO72Nfu9fXl8/Dw+PZZbWXYAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAChUlEQVRYw7WY2ZqqMAyARSmrWsK0tGyu5/2f8RQYHcAuwGRyp9b/y94mu51dTunBC0NCwtA7pKfddon2yRkmck720SaSF3d/Z414ci4l50/RsO6b2FvLOwbqb4WQJZ1IKUWhfgiOK1AHpRQTNdVKLZSC8WEhKlVaFbyiRqm4Ui9YYqwfKpSkDpEKF/pOvysL24o6pWoZxA7l9gBNSRdJ2QDsbSxloqCLpVWmmt2VAJN0hUgGxDezarpKagaJnpZAUdKVUhZA9P5iRtb9bqQxHW1vsfEry76MlmpiGgH8s7AsNAkwyzc/htbKstBaiP2ZwxoHy0JrpumWmp3/ZplpKghjQwOjkSOWmdZCMOpfUFQ23+dZltuiUBXw099iMFTRbSB0sIF705/jEL97NBQG/a+DNj2sp10NBws4vj3GDWcueW/ZAFO0/EJNqgWvfGXmbvigP7Dhg95rDIZL1XP2sBfMIgK8b/fXv4fVQwgio/vXwFQIor5dCAyY6JtHokmy2/Vig12uN008u752hlKT97kNlmtqoYSzejMB09bQwwx7aCuLga8aRuPshXPNtHXaQKqKXDj76kcAdDShit2Dp/PcZzQ1p54qbcNpYWot0KTG5zmu+u0UNvTCfCam7ya0DkbGaXbPVsp9fEsRXBiqmagBQE0N1KRFLSfUQkdtQbjNEbVto14oqFcd7iWM+jxAfbjgPqlQH3sYz9Dj3zyQu4DiPd1RhwrccacbxCTWIPaLEZHpxv7Nw6t26CeIYzXuwL/ziSUKK1cRuEsS5PXNsFgSSIulpSsvvmjl1SmHt4xDXhOOFph8vsDk6xeY/bbXvFo9bVv6kvnSl2xb+r6CO15Hu8L3H+NWFghrcurgAAAAAElFTkSuQmCC",
  "vertical": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAflBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d9mqKXd7OsReHPL5+EigX3p9fLM4uHO6OPd7+zs9vT4/Pv7/f30+vnS6uXh8e7u9fV3sq/l8/Azi4eZxcOqz82Iu7lElZHw+PZoyfxSAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACfElEQVRYw7WY67aiMAyFBbmIqCVq7aEFAXXOzLz/C07AGxSQlsnZP1wuXXyrSdPQ7MXis7bx0glD3w9DZxlvF/O1ctc76Gi3dlezSE5UP84LeRVCKSGusuD1L5Fjy9sE+FgqVcY6ypRM8Y9gY4Fa4qK4PLNBnSUuMFoaomJcVSpyNqpc4PICk2C9EFGKTUghLvQm844RljmbVF5yiCYW5wIUGTNSVgC4n1gYomTGKjHU8XStgStmIcXB98ZZZ2alM4f1MG0NacYslaXgD+eLW7OQxodornWMj0gH9nQF8Nfs6UrfBQCt3rwISiPU1ynZ9yok8rSEFWasY5L0aEW33GLD5DesHg03oR1oYBbkg9WjlRC0+hekuQ1Lp+UpvPtbBMqOpdMERK8eDakp63jDjz99WgqbV8aEKetrj5+HfY8mnllbAW9nrDoM6MliDYz1aDmH+0vV6fSwSzKk44P1gPVpEpxH+luHskpGVbOesDutah/R6B5lJ/2nj6wXrP5y6m7BqmkXnU59uOwH9PvXpUG8Yez5yytOt+mJNq36DdMkmr62g4wClsEO70zAGQWMcfCwYRQ0sAJiPOSSBibxsDtwpYFdsWxDk4NpAhPYb3XY9+3U1u3bBuZ3y6w66oVfGcIUFhopjDRM0g0gLQ3SoiU9TqQHnbQF0TZH0rZN+kIhfdXRvoRJrwekFxfaKxXpZY/iGrr5mQtyvaF0V3fSoYJ23KkHMUU1iP3HiMiHxv7Zw+vg0O8TjtW0A//C8wGorAhak4TYvrkbS5LIWDK1vISR5VUvjs6MI7YJWwam0A1MYW9gNm7vuLW6nWf6+rrp688zfZ+b27ajp7bvHxROGqsW4ZoTAAAAAElFTkSuQmCC",
  "blades": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX1mqKXd7OvL5+Hp9fLO6OPd7+xElZHs9vT4/PvM4uHu9fX7/f30+vnS6uUzi4fh8e4ReHN3sq+qz83l8/CZxcNVnpu72NeIu7nw+PYRUf1/AAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADY0lEQVRYw61YaYOyIBDO0szcjaZEzavLjt33//+/F9SUAe/l+RbBI3MPs1j049tdGbZtWbZtrNzvxXxsltsdIOy2y80sJsPhx+klfPp+FPn+M7xQvuIYU/m+1uxYEEYxQYijMGB/rL8mUK3YpWh4Jq04h+yCzmoklctuFfgZ6UTms+utxwhr2owqIgOIGJ1tDuqdSXjLyCCyGwVn4HJLgEtMRiG+ACz7uJiIIRmNGxO1W11boBGZgIiCZXZznckknCls29m2EMRkIuIArHZ90clcjI22sS0ny1hJ2mLTDcA/MgsRgORvpgM3MhM3cExJYRcyGxfsbi5S/ut9PQzg+n4hI4iCrgUhk8N+FA6JIOhayF8Q1LGdjuRibGkd9QE0+c2BJopyvu+OhSqOItz5Ul4f8sGpczQEjQL4yR9Jw2ztIC397NFaAF+1xvx6NWWbTmSYjJzYxlS42vrjrzRDZMcxZEdEllEoi6oh5jBvCpnX/AzBqNR//jvZuTTBRlT/bDJmgk2RLkIdZGGRPLYQ6SDzi7y2g1gHWQw71jMBFffMdA0GCiZLGDj5sD3XMWRXtlFKRC4L8lDZlCceAifDK0mufDRkwW7AE6299qPxQgefzG1tITDroBsFKYR9lm8VsvQ4juuYqmQWKB2B98qPA8hfnlqlrDayuSXPUsWci1adYYlR0v3xBshk10B4IJsxOz+693LXWPW0d8ldjBkeafekczN3Wre7lnPPF92cB8fB667rrhzoosPxw3fhcFFSr2nHdh7oUgriwp1OhTBvRaxC7Le4R0pBUnIs9cy1/svd/KEYZL//bfYoyXEpW6BMOPU5hLz6gpqUyrSNC8qHrJEIo5JdJSsLCi51FVmnriurKGRVqcNFuCLr9oLSXxSyTxFG7UHVuvT4Z6GAvURWtweocWnIHj0xppDVjQtuqT5kv91RmKtkTUuFmr0PWdHTyZ6ZnOrmD5EJzR5qQ2sx2/K8WB8Esky4GG6Q0YkeshNpb5C5QWNZlh4xpb+k1l3ro0Lvc4c/xCJdD7E/PBFp27N/9uO19dFvaXxW633wL0xrohV6RhF6hySaxzflYCnUNFgaO/LyR428+OX0DeM0jwmFAaYvDzD96QPMYtrbPVr9njf0teShrzVv6PsxrjiOHjLff/8vHoZFGrcQAAAAAElFTkSuQmCC",
  "diverge": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX0ReHNmqKXL5+Hd7Ovp9fLO6OPd7+zM4uHs9vT4/Pv7/f30+vnS6uW72Nfh8e7u9fUzi4dElZHl8/CZxcOIu7mqz813sq9Vnpvw+Pb81D0TAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADS0lEQVRYw61Y7ZqyIBDN0sxqYycFNDMt+9jd9/7v7wU1BaREY371CJxmBubMx2z2Xr42C8f3Pc/3ncXmazZdVvP1DiTZreerSUhOwI/jPLlRmqaU3pIc8y+BMxZvu2TH4iQ9IkmOaRKzheV2BNSCKYWTE9LKKWEKBgtDqA3TKqYZeikZZeotTYx1fQaVogFJGZzvDvqdWXjO0KBkZwzBgHJzgPyIjOSYA8zfYTETE2QsZ2bqa3etAadohKQYPPc11gmNkhOGtR5tDfERjZRjDJ7eX3g0FkPDOrT5aBsbSzV3ugL4hyZJCqC8NzeAM5ooZwhcxWE5miy5/Nw2gvNJVO4NpIyIcAmiocvOyEP4bSjhoTN0KfAXxG1sX7+N5dpGfQwdvwXQRRH/SxMzuQHtIQpBy9EQt58J2xOZeD1iG1uvoRi2rcfop2D06bUV4OxTsAxDnVQdkcMmgqEEnMb9p8/BTvUVrAT3T73N6gpWFV1ITD3lndV2zitOlKh6SgTU98l5bQcyJ2pikx99E5t1gMKO1UyAB53N0PaDmzC4jDByO2A5bFiQJ3bAEhbsDtzsgN3Ys/WFwPwIjDK+tQrmwXBFwB+VQZbyTMB4vH4TEzADM+8c7P6Bzy4/l/Z3ycFK7ZICpn8aLELD55GfOhR/nlihEpXC09A+2iram9OkifyQdNg6NP5odeFUYTWaER7mJbd0T56aadF4OGkC/SBsv1e/SaVeeO8tK4HeoyBhM7lX7BMWCBWVsfs7eYVWUZBKjs+tpHiUjbMK/rloXFc+CqJDq8lRoe2aaQW6/WscT/4Eku0zbU3bSkLZKzxfdEuFkh/2/YQip7qLhPRQgog8JLxLL9XJSbjKh+xPr9Gj0D70S/GIrrX6EeonYak8aNCi4Qws7WnLA6lwMULr72gLF6mkMkHTrHcllVTsDaNpVoViTypDu/2FHqvoY2WCYlKB3KG9AYvUTmAp9Sdq3/Rb/r4ys7eklO5Wmwq77Q5vxFJkqRH7oEXEurZ/cvOqbfo9i2213YZ/5nojb+HNKMLukMTy+KYeLCWWBkumIy9qNPLiytkbxlkeEwoDTKoOMOn4AWY17X09Wv2aNvT11KGvN23o+7xccRw9dH3/AelEHdoERtpHAAAAAElFTkSuQmCC",
  "four": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAgVBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d8Abmn////H5d8ReHPd7OvM4uFmqKWqz83L5+Ezi4fp9fLu9fXO6OPd7+zs9vT4/Pv7/f30+vnS6uXh8e6Iu7l3sq+72NdElZFVnpvl8/AigX3w+PZnBPFzAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAC/ElEQVRYw7WY6baiMAyARUFEvdq4dGFH3O68/wNOAcEWKYuTyS8Oab/TpEnaZjbrl5/NwnJdx3Fda7H5mX0vq/l6B5rs1vPVVyTLK6azLHwKEUVCPMOMFX88aypvu5TTgjCKiSZxFAZSsdxOQC3koliYkk5JQ7lAbzEStZGrCkRCjJIIubzlGGNtV6IiMiCRxLn2oN+lhZeEDEpyYeANLG4OkMVklMQZwLyPJU0MyWi5SFPN7loDi8gEiRg4tpmVkkmSMlh309YQxGSixAE43f5ik1mSxrpo88k2vizt2NMVwJ9K6x/f8jlXUfqvXQBoxZvtwaXSXfeKHKiOogdVe60jxLNbDste69prwnUY17WvtWV6uG0a5x/14Q8d9tC1x2YTVEOXtZE1jJ9LyX0d5ufVf67BpKFLpX5BkOiww6lvB08HHZYE8K5vHjRZVJvZR6tZDYwI8JoaDQFRYfzQSytZB67CSADbxmNCg51PfbSX8qzBRO21FbBEh5EeWq3SYQmD6lC11BpWwcy0RqHDSAjWy/3pB8xEe/9uwdJqC1aK+98wlebfKL35rZ8tmNyCVVkuwi5YM5Heqzi4U225bVhYFo81qKXal+Nz1aRfJVFV03P5qeaHKOvaDrSaSPnDbwenWkdqN/oPrpWUGHbyzgRsKNR5TmnOhxKDgS0LRmZOnF+lppW1jJvHZrCRSW4+KWnBarx8LGjUODiUyW7B06i/67ML9t04+CnD1lUSsyV+2y7+rq6fImS97YHd9k2YvM+HWx/MgajPZbT3h3ZXkIGGChsw8zrJTNQNQA0N1KDtTSc+MZ3GJPqV0uuoREctQUPFkU8qjqhlG/VAQT3qcA9h1OsB6sUF90qFetnDuIZu/88FudhQvKs76qMC97lTPMQirIfYPzwRWdez/+vHa+ej30F8VuM++Ge2A4DVisBtkiC3b6rGUojUWBrb8hKjWl7F4vCacchtQqWBKdoNTDG9gVl2e82t1Z/vmr5Ou+nrfNf0rTdXbUcPbd9fyusqoUzU/s8AAAAASUVORK5CYII=",
  "round": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OsReHMigX3L5+HM4uGqz80zi4fu9fXp9fKZxcPO6OPd7+xmqKXs9vT4/PuIu7lElZFVnpt3sq/7/f30+vnS6uW72Nfh8e7l8/Dw+PZigOySAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEMElEQVRYw61Y6YKyOgx1Q0VnxIIspSyyqOh9//e7LVvbtB3Bz/yEcshykiZZLP6W3+N6udtZ1m63XB9/F5/LfnU4IUlOh9X+I6SlzT73H+krjvM8jl/pw2dP7OVcvJ8t/SxJ86sjyTVPE/pi+zMDak2V8tO7o5V7ShW01xOhjlSrJL45RrnFVL3tFGM3OwqVO28kp3C7zVu/UwufN+et3J4+st8ot0LocXUmyfWB0OovLGpi6kyWJzXV7K4D8nNnhuQ+sjZmrLszS+4+OujRDii5OjPlmiBL7y9/NhZF83Voq9k29pZqYrpH6D/96YDUWVVlRRgYooAQ4NvGRk/dybD0zqN4WahniL0BDnuop3AtIHVyIRq0h0y3o875RIEywNEgiIZuVSODqP84CwOMsduQqgevsGroVqhfKIG53XRfVo30sOzwYShuCeL1zUYwi8IOylX0beE8iBYje6zRKNFhedrYFVq0BP2MHovB/5mNF9fAuwtDc6Fq24GvvuwxzI5H2MR5l/0qAl7zUXepLmENq5he2JxBreKF/CxFy979clIGzCuCU4IiK8usCIBLXZCidmclcH8k/Te8jHQNJd0rGIJ9Wy5kKxv23eifSGR/OdiOPUW1tC0eB0Ay9tdQjJyYS4FAkBrEk9W1E5LSkv3UG/RqsSJCdXBJq+MQF3zmp/oERSfaMyFf4WsmeI9Tt038UtBfZq6PNrRgyMUn46dCwPWWEiF/V4BCdKRJnsJYDvpfBO91unG2uko8U5rsS/SSnnnj+UAlesSD6MGXL0rbnZyYmP+RRQxUQsKNuwgE6sO5g2DsEOHeA/ns8uiUMJwMzAI0c+tBG1a6YFryeFbwbU6JZiFTe2EAq5RAcTBopkwSs5mTfCbXVHMAlGgyMEgNuRQZqREIicKpsTa3d3+RtoDvWtIedXf5+3QqFYeydIKJDuPpEV2iu2fo/zbRQQnCWRTKN4u2BGVKnrclCBRH5gssX2ua4sgU87CmOMplu5Z9gUtt2S6VQtuXbflCqaFjw/EW4PYTVbH+QpGvuh7MDflZt7vqXOnKAbwYrjr5Eu7AaA9k6g76BglcdOMlLLUHLVijbU4Guz3NhT+2B1LjwsCK3kmFDqs+65qasXGRWqpaYkKjqNVyxVNcwFsqsdmrh1agY1hEBHtc0j9UsIRmT2xDOzBqBq4GRmSkaYKQZANHMqVBugmKiQ1y1rEzo3LRNdvnqNFNAltpPulbd6xt1wWoUD8/7XVDRQC7/lpog8pCzz0wVPBxp5Kw2kYjIKQoSBNg40AMxh02iHURxa4gk8ZhZRD7hxHR1439Hw+v2qHf+uJY/d2Bf7GxEPrWKuK7S5Ivr2+6xVL6pcXS1JVXPGnlxZT73jLuy2tCYYEZwwVmPH+B2W57zavV38+WvhZc+lqfLX2H4Irr6Hfh+x/w1CdadT0jUwAAAABJRU5ErkJggg==",
  "target": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAflBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3u9fXL5+FElZHp9fJ3sq9VnpvO6OO72Nfd7+zs9vT4/PuZxcOqz82Iu7n7/f30+vnS6uXh8e7M4uEzi4fl8/AReHPw+PaXSGhgAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADCUlEQVRYw7VY65qiMAz1AiLqWFLKrYCAyjj7/i+4LTgzBVJu280fP6U95nISkmw24/Jx3m8dx7YdZ7s/f2zWy3F3ukJHrqfdcRXS1pXX2SN9hWGWheErfTD5i7tdinc5iGtJmuWkI3mWJuLB4bIAai+UYumdoHJPhYLufibUWWiVhBXRShUK9Q5zjLUcAZWRCckEnGNN+l1Y+KzIpFRPBu6EcjuAR05mSf4A2I1hCRNTMluewlS9u07AMrJAMga2pce6k0VyZ3DC0U6Q5GSh5AnYuL+YFotzLRrD0HYjNkaeF2ktRWJ6BPijNYZ6HtVHAaDHN8uFJ1kHJhjiWj2HPchaMPLo0u2sd75fRLEnJI4KXx8E1dCDzshb4CkS3HSGHpT6BQma2+WX1xOKwlUJ/NY3F7Asqj89RD5r5GgI7k+NhgSz8H255L4MgM8j2v6CKZfA5cdjIUpU6aVajWbdejDCVDt885VVOBblfWpwiqNVDNqX6hapYY2NgT/kmR/glqawfbt/kJR1wyyctA3r6mGKuq2VQ/fLOAZEvf+LTKRun0gIjk25GFhZSn8pfPfLUv1GMUPTpnichiSTp7k+F7l4/DWMp6xrV8gR7wdj9TVAVMvhKnomYNjZegyMY//GwBIFo198/L6Di5jSuOj7wR8UorNI8r7/C3GyVLDfhSPwu5QuBhHYC8q+EPLzrtEtWtfOfhq8BG2dQWLGHRuKJq+aLCo6nogH4XR6YBFt71Epsf+GLlvqyet+3Dx6n4l6YLZKM96tXaWSSu/PsnuCq28p2yyYUTONBsAoNYyS1mg6GU10oyVoRXGUTqV4cUTK9m112Tb6QjH6qjP7El7SHhRT7cFo48JVMD7duIy3VDRa1lIZbfa0beiNzm5DL/+nQZYBNde6Gx0qzI47chDLTA1i/zAiMmzsXz28okO/bXCsNjvwbyx7LArLVhFmlySG1zftYik1tFiau/IKZ628pHLmlnGG14TKAjPsLzDD5QvMZturX61+rFv62v2lr71u6fsdXHUdPRW+v4ygH1xORoeEAAAAAElFTkSuQmCC",
  "updown": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAb1BMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz80igX1mqKXL5+Hp9fLO6OPd7+zs9vT4/Pu72Nf7/f30+vnS6uXh8e53sq8ReHPl8/Azi4fw+PYYPweXAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACcElEQVRYw7WY6XajMAyFw2IIkMRoqDfKkqZ9/2ccAyUhYJtlNPpJwne0WVj3dHLbNQu8OCYkjr0gu56O29lPb/Bmt9Q/HyJ5Sfc6a+SDc6U4f8iGdU8Sby/vEunXhFQlfbNSSaF/iC47UIF2ismaGq2W2sEk2IjKtFeCV9RqFdfuRVuCDWONUnTFlMbF4WredYRtRVetahkkK875AE1JN1nZAPgulg5R0s3W6lDt6UqBKbrDFAMS2lk13WU1g9RMS0GUdKeVAog5X8zK+vy00piJ5jti/MjzD2ukhpqeAX4cLAdNAcz6LUygdbIctBaScJawZoXloDXv7ZbZk/9k2Wm6CNNAI2uQE5ad1kI0mV8gKlfuizwvXFWoBLzmWwLKWccO5qwph+Q5o0G4e6KHOWkCLs+MceM/7uPbA2yg3S2uRWO/MnPGvkdPfmE97ducNQbDR9WzzbD7GNUI62hmz6gE7zf99cr5fsLsJ74eSnC2pf9lL5jdRN+4/vqk3gKT/fBIQWHAeD/XblBiwEq46TsTsEXe/8zsK8+/5s8WlWAQ6oHRmHp13e6LQZTpQy6XQW2xYlGBQLfsAwf20G0bLw5mYciQIYvFopyxGVYcqG8HI4s2OwhTutFQYahhohYAtTVQmxb1OKEedNQRhDscUcc26gcF9VOH+xFGvR6gXlxwr1Solz2Ma+jl/1yQu4LiXd1RlwrcdadbxBTWIvYPKyIzrf2Hl1fj0k8Q12rchf8UEgAsKQJXJEGWbwZhSSIJS1slL75J8uqcwxPjkGXCiYDJ5wIm3y9g9mqvXVq9HhN9yVz0JcdE37G4Uzl6rXx/AQzvF/hbYAWgAAAAAElFTkSuQmCC",
  "floor": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKUigX3L5+Hp9fLO6OPd7+zs9vT4/Pvu9fWZxcMReHP7/f30+vnS6uUzi4fh8e672NdElZGqz83l8/BVnpt3sq+Iu7nM4uHw+PZkxihzAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADR0lEQVRYw62YbXuqMAyGRUFEN0uUlrehKKLbzv//f6cgYCkptI7nExfKfSVpmyZZLMb1uVtZrus4rmutdp+L97VZbvfQ03673LxFsrzqc5pHd8bimLF7lNPqjWeZ8j7W/LMwihPSUxJHIf9h/WGAWnGjaHQmqM4RN9BbaaJ23KqQnYhSJ8bNW+s4a7scFZMJxRzn2pNx5x5eT2RSpysFb8K4JUCeEC0lOcByjMVdjIi2rtxVdbi2QGNioJiCY6tZZ2KkM4UtTttCmBBDJSE4eLyoMYvTKEZbGvvYeIqs6Qbgn97Xh1ZpswoA0n6zPbiqvy+zrGxRgd/pu90hni0FLB8x5uL7l+bx2xfU2Jb3t9tuPPjcmqB5PIqwQ7cIoqPrMScHsMeRK3jBuKNrIX9BKJ/t4rtQwg69h+rUh/DKbx7Ip+hL+Os0jDDwuhwNIcLyS30YCeGjixhDWBdiAGNt1DZATwgrNYGdKDwvVUvKYQMWyV52KmAkAqsJ/3mc9cNfHCdg5+cSbPrhr1l+FryUVS+KCRhfgk2dLkQv08zHdCNTsKhOHtveJsNht3QSxuq8todk3M3LUTgMSlgCe14zASUTiylKCSMUbJ4wcmJAU8Ny2PFDPrgpx2hqWMQPuwV3gtMMYXe+bV35YCIHXQvGeL5FYVIK0oY5gFYEveSoBYv5RlPAVHq09wgKw91U6sYZxDBmY3dLpoZhW2PkOq8uJ6LcGiuT8q5GfHVPqbxpd6N3uaQqTWZpfyXE4zQ46EqlZRV9/0cKnnjQ5RRUXgJcWS9NFmLG7FKQVnJ86fF0rQi64PWSo1babhRU3xfHR11XBYQM0rZ0oSjdvDx+inZ31Mn4twd7XijyVTelsjHyV6pGPfQS1jhR2e1LetlewoPyYHKPDJNwVx4MCxdzdYULUlIZ61VSIcWesWHeWBlqpJNgmFAgF0cjFUiBXC1oIm5IbR2Q0r1tKkpTWIk0FV27czNj3dB2p2rE6hVNDwZK8UbsDy0ixdr+t5tXtOl3Zmyr5234F7YDMNcoYt4hyczjm+dgKZppsKQ78mJaI6/KuPmGcTOPCYUBJpMHmMx8gFlPe9Wj1c/3hr6OPPR13hv6tosrjqOnlu8/ll4faZpWlxAAAAAASUVORK5CYII=",
  "radiant": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d9ElZHL5+Hd7OtmqKXp9fLO6OPu9fXd7+x3sq/s9vT4/PsReHMzi4f7/f30+vnS6uW72Nfh8e5VnpuZxcOqz83M4uEigX3l8/CIu7nw+PaDdFmMAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAC/klEQVRYw7VY6YKiMAxWBBF1rLHKIQjitTr7/u+3KSrTlgLFyeZnaD9yN8lo1E1fi8nY9z3P98eTxdfoc5o58xUotJo7s4+QxoG4zsvkEYZpGoaPpOSCE4yH4i2neC1K0owplKVJhB+mywFQExSKJ0dmpGOCAgYTS6gFShWFBWulIkTxpjbKuj5CpayHUoTz3V67o4bngvVSceYQ9AjnAJQZs6KsBHC6sFDFhFnTGVVtN9cceMoGUMrBc9uxjmwQHTnMzWhziDI2kLIIPLO9+GAsROMmNGewji9NDT6dAfytD8TbN8UWXgDQ4s0N4Pz6uN3d1xLl33FvhASuZrDy9el0WGuU96GVargtauPHDaz1eqPe3ef7hhNkRae1knu8fLjsatoItD/y1RMyvnVFp1L9guid2zke3coHr8jY62Drm5r1EfzUtwDqLEItc+VgjFcvCucihFd+yEII6hoNUc1umqjBiYX06h9ZBMvaYuEQMLY9NMwWvq02A140r2LgtoGx21q3bMHh+aiO5Rr2viq8eN+2gLFdg5nA+GX+YwOs+vfTiyawKhpPaooGTy2jpoW2FdhVBlNi9dr4RVQFrqNU6vehEwbsVeac1Hi767GcVMVjDmmn7ySwp6i1aDvVn6KurSCzAati9UcYYbWDkqCwwp4JOLMCqxycKw5VXMDBxYJRWoLFd1nRm56zJSwwyRNLsOr+Xc7ZjeqBCYbswxasUrS2Wq4Z7YFh60uJ2QemqCYcEivu9AeBKeVor+WnAPOUMOupGnK122thm2KgkYKRqknqANLQIA1a0nQiTXTSEkRbHM1l2wjWX7aND4qBY/WgGJ+6TviOp878CHeDtT/C5vagC6yjPSBtXGhbKtJmj6INXf6fBlk4lK51Jx0qaMcdMYilVIPYL0ZEbhr7Px5ejUO/RzhW0w78I9cDoFpF0C5JiNc3z8VSQrRYsl15hVYrLyEc3TKOeE0oLTBDfYEZDl9gVtve9tXq12dLX09f+nqfLX3fzpXX0X3u+weKISBv1k+iagAAAABJRU5ErkJggg==",
  "duct": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz80igX3L5+FmqKXp9fLO6OPd7+zs9vTd7Ov4/PtElZHu9fX7/f30+vnS6uW72NcReHPh8e53sq/M4uHl8/BVnpuIu7mZxcMzi4fw+PYDsYbhAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADPUlEQVRYw61Y2XaqMBQVBBFtTQ9NGQQUcKj1/v//3TBJEhKSIPsFliz3OvO0Wk3jc7+2PM91Pc9a7z9X87G1dwdgcNjZ21lMll//HRfxPQyTJAzvcYHrX3zLlO9jQ/4WxUmKGKRJHJEPmw8DqjURCsdnJMQ5JgL6a02qPZEqCk9IilNIxNvoKOt4hCpBCiSEznOUdicaXk5IidMFg68QzgYoUqSFtACwp7iIijHSxoWoKjfXDnCCDJBgcB051xkZ4YxhJ2bbQZQiQ6QRuGJ7YWMuwoZFbLaxjp2mAp9uAf6hWUgAuHhzfLigmbiA73AGK9BsFGy47XvjX7+leP5eg1zmBFrRTadk+aXAbylWdEPVL4ja3A6+lMhugqyPYKhvPnRZVJNVtU5V/zKg6umuY7YQ/FeNhggNZAHzQiEvr9+trmPTRfDxslioQ1bjr5HvmY9F2/Txik+6ZCj/aWQbWQ1D21StoYapyRB6CO0Wg9WZ/2xC1rLdRinqt1pGyIgM1ZpmYxdsm3IRG5LltRfKkZ52UxMTQzL0J/BB2NS1A6SmZKiONy48UjiQmQkwMia7Cj5jcEjBKMzJSkF0FLAnSR6zZI8jwaN/6cC7QGC0mCS7BXeWTKtYEH8+ObI7CVvvlZiKEnTjPPA9cqfHkh2nCpkGmQv0RFD+iFHHgoIsIYHGkk1l0FFNxqj5DtnIZpKoCoKMkP0FA4g3K/LIOTImNITI5E6pcjY01qrxLp/qVQEbtHtlL9eUrE4nJtGlNpMg5xKdKUFvoClBTHF8A21xtE0GbDnask03lDfQNhS61clx7BrIrXuWpbDV0U14qrRmXSv56er2VdiEqfFgMjfzNuYqUW6+xgNqcFEmetaVIp7sNbhQI9VssmGkGoa9uWTUsDeMoTPJTpRgw4AsxaNL6p4sY3oCMyDXDp1O0Pz3GSCK7JZRvY8b3bWXioxrLKKlQnvdEZGN1p16EUv0yCrlIqa7IvbpxCzD9tzl9VaO9ibh0u8uuFYvu/CvHBdgqVPEskeShc837WEpXuiwpHvyCrVOXrVwyx3jFj4TUgfMkD9ghuYHzObaKz+tfs47+rr80dedd/TtnUufo1Xu+w/GLh3jG59MhgAAAABJRU5ErkJggg==",
  "air": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3L5+Hu9fXp9fLO6OPd7+wzi4fs9vT4/PsReHNVnpv7/f30+vnS6uWqz82Iu7nh8e672Nfd7Ot3sq+ZxcPM4uFElZFmqKXl8/Dw+PZdF5BmAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADT0lEQVRYw61Y6bqqMAwUBBH1CGFfVEBxve//frfUjbZpKX7kFx6OY5omk0lmM7X9reeG49i24xjz9d/sd1uaqy0wtl2Zy5+QDLf7eliljzjO8zh+pFXY/cU1xuJtFuRrSZoXHmNFnibkxWIzAmpOnArTg4faISUOunNNqDXxKon3ntT2MXFvoXNYyyFQuTdgOYFzrMG4kxMe996g7Y8huAPOmQBV4WlZUQGYKixyxNTTtiM5qjxcKwhzb4TlIdiWHOvgjbJDCCscbQVJ4Y20IgEbj1eowmpP9SlC0EIMzVSesc78zrJaPClyp0uAf1Ko6Oa/7SZ4lwNw+Wa5cJRjZf7XskjMENfiAlbJz7ijIM2loaA74X3FpttaFfxrB3Ghj5fu8YpcQv+gC8UhvTsBaF7PDXm+I6Ww6PEXJIraLn2/7H8IxKpP4MtvLiiqKGLi1MVP/J8Y3A9HQ+Kpwc4MGJK7CWw+EYtVJXP2g/bzIUM9I64t3vkaqtkwYm/2hnFlCM+mauhzGE3fBnuTgvEKvy7x1AHBCiKUjJ5XsGTDX2eBzEpaTyf8hxKauCZzyqj01XaReJ1S8lgxSTYAll1lIYgpr22h0Dzm7X5ScC5siWaC0JvEQrAIYVTTgFWwJkWeTgOWkmI34DEN2IOkraMuTH2LCd+yYOdAz7J7jYHZ/TQ7+fqWtXyXsn8H88urAPbbMWmdsCUvxkzb6pIh4BfYyNSI2h5NBnxqjEva+utO1w1aLmnHldPu2/bOXD/uymlcoffcuXOedYXOUxANzE7GPM0n7BHTm18UxJHj5ytsgr7h2jfZthknFJ7kaIo30MjZ+k4TbHejidYKtL0U+zl7TKaP9LXaRWwow62O6XAfFVnWSKvTaMJs7607uOAcoU1YJg84VZDhrzh5IBEuOnpFFC64pNJSUoikQsWejsbDxB4uQ4fVZ1+GbtQCeVgX4wK5u9BitGKXSXd0qBiaJWRDBTruDEw58nGnG8TyUfOXYhCTjIjyybA/DJu6w2uEz6z94KNDvz3hWD3twD+zbICpVhHTLkkmXt88F0vpRIsl3ZVXrLXy6pybbhk38Zqwt8CM+QVmPH6BSbe98tXq329LX5tf+tq/LX3fl9tfRw9d3385ox8Wr2j5bQAAAABJRU5ErkJggg==",
  "quiet": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d9ElZHL5+FmqKXp9fLO6OPd7Ovd7+zs9vT4/PvM4uEzi4eIu7l3sq8ReHP7/f30+vnS6uXu9fXh8e672NeZxcOqz80igX3l8/BVnpvw+Pb599v/AAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACu0lEQVRYw7VY2ZaqMBAUBAG30MZAwBXQmXHm//9vEhAnRNbcvvXkEa2Trl5I12zWj81qbnme63qeNV9tZubw7eUWGtgubd+IyQrk32nOH4wlCWMPnlP5TWBN5VsvxN8inqSkgTThkXiwWE+gmotDUZ6RVmRcHDCYj6RaiVNF7Eo6cWXieIsxwTqeoErIABJB5zmDuosIb1cyiOuNQjBwOBsgT8kopDmA3cclQuRkNG4i1G65lkATMgEJBdfp5srIJGQUlu1sS4hSMhFpBG67XnQyl2CjbWz25Bifkbbk1Af4IUZIALR6cwK4EUPcIHA0wXJijLxZbisj8ZUkqIEuzIOsAl0o8wuivt6Oz6eBro/gb74F0NdF90sYnvvZGASvGQ1Rzw8/QoHdQKARrF+Kse6f7cMxZKxWzQfaqVh8DEeRXSlUL1Wre4ZJuUaREQ7WU/6sT67wPIYsq1Lgd8pfynX5JO9k9+MufkuBX44L3iPX14G0kH2F4fEtTruciWqRHfY1Srl2BVHJitOpeJKFez2fcq5tQWnLola8QlWrf2Tfz0+f8uG92aCwFXcmoOrBVCohl0YmIy9bSyZFC5SCIwZG3kEm5dLIyvTGNe2HNohWosm5RnaOK7y+VBLwXYt1fzsaF81uwUMjexsRCpnU9FLUR2uUx0OUrddozCGysvZKKU96nEzM24lk9zrHh1AbTJLMbZbZEFlRi1bopZaIQjMli9vIUMNETQBqaaAWLWo7oTY66gjCHY6oYxv1hYL6qsN9CaNeD1AvLrhXKtTLHsY1dP1/LsgyoXhXd9SlAnfdkYtYQpAWsX9YEWnb2m+8vLYu/S7iWo278M8cd2IWeqwIXJME2b6pjCWOZCyNtbzYKMtLHg7PjEO2CRUDk+kGJptuYJZub7e1ujEzfV3d9HXNTN86uaodPZS+X27vHemXNj9zAAAAAElFTkSuQmCC",
  "moon": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8ReHPL5+FElZHp9fLd7Ovu9fXO6OO72NcigX3d7+zs9vT4/PvM4uEzi4dmqKWIu7mqz813sq+ZxcP7/f30+vnS6uVVnpvh8e7l8/Dw+PbKf0idAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEE0lEQVRYw61YaZeqMAx1Q0RnBlp2UHYVff///70uiDQNgh7zYeZMx16z3STNYvFafg/rpWkahmku14ffxeeyW+3/iCJ/+9XuI6Slxa+71/Tu+8ej79/Tq8tPrOW7eD9bdi1KjydbkdMxjdg/tj9vQK2ZUm56sVG5pExBaz0T6sC0ivyzPSpnn6m3nWPsxmRQR3tCjgzO3Ez6nVl4O9uTcr65xJpQbkXI9WTPktOVkNUrLGZias+WGzN13F174h7tN+ToEmMzjnWx35KLS/Y42p5EJ/tNOUXEwP3lzsEKYhXNxdBW82yMHcdTLUViuiPk3xy7CsdxAjUKhIB821jkNstJHgOLYYZYG+Cw6zyPUwbWgLOrmm4H1Pmx52XgKGNYwGkiCENDt4iRmYfcazkYcBo3dDuoXyTSuF07iBKVOHRyyPqIPOubRSCLQk9eK5XTxunEA7r5xOprNIlgZibdrd5nQVMW4jCX2nl1Uw0uROSn95g/gkUHuSolCeyy12+o2vaRr67qsZBj0Wb48fqBFbI/erTw6TWXyKa6hDVMhCwO2I9C04ydZFTXzE7JsnP/RQ9ZZXOw+ml5U+cCoQ4EFm3LSqWoJa1U3R9SGcVMAeszz6HCB1paRiJxV8DKujNAB5M051iZTpdUFI+9mmRCMZ5GIfvdwivS1AohrS/q2h9RaFn2fqd6qkt/5mjNJX9sZiKucpj03MuV4A+qRonWE5dsWMFQik/wDHmtly75DTEKdiUHRvIU0q985lYxXWmfEVizlL3DhM2eoaDhVA/o5c7S1lSJmQ8IWSBVFXanYThNCMb8nwzLqqbaqHAwQ00zhXIe5rXRWYElmgqmZmrgjMYOBwNmqsWAZwcN5psJwNS0D/MRJo6AgdQYBoAbSmej8dQASdsCDsXUGSWQnrSATiUsChItnw4DpxMgus6hTHYXr5oA40QHJQjhUNh2JbEt4ywIsrgp8iSBk4MoQbA4YhyqHq1vKB5WHEHZ5hxKNBuaZApMlm3YUHI8enEB8GKsocBWF49mfVCVdVHUZYXMR12r05pw8ejcY1IpU4jahOF4IPqT93JG1ppgPx5og4v4dB6+0svTiLkdG6mabt7BpHQwLzxHKn3YE0MPRWIa5Oj3DIY9ZAyVM2LSqBpkcjzQPHAeKIYNyJLfDi2qhxZZ2Y2mbWi/GpB5QOHoHhb9sJh7rZc8hjKqEx6M7uijIs51QtI6xIqPOeO5kxVUgcrLEH0Qg+cOf4hhj+AwLlthYZK3TTDSlcjuwyci9hheffx41Z2PPvqNLz6rv/vgX2wMPAqfrCK+uyT58vpGLpbSLy2W5q68/FkrL67c95ZxX14TDhaYPlxg+u8vMMW2d3y1+vvZ0teAS1/js6XvI7jDdfRU+P4D+PEkPnefKlIAAAAASUVORK5CYII=",
  "calendar": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKUigX3L5+Hp9fLO6OPd7+zu9fXs9vT4/PsReHO72Nf7/f30+vnS6uVVnpvh8e6ZxcMzi4dElZF3sq/M4uHl8/CIu7mqz83w+PaQn+jSAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADfUlEQVRYw61Y2ZaiMBAVBGm021jsYRNEW535//+bJLSSpEMIDPXiOZjck6q6tW42evk6bC3Pc13Ps7aHr81y+bD3RxDkuLc/FiFZPr0eN9kjSfI8SR5ZE9MvvjUX73NHrqVZXiBBijxLyR+7zxlQW/KoODsjpZwz8kB/awh1IK9KkxqNSp2Q5+1MlHU8ApWjCckJnOdM2p1oeKnRpNSXGPyJx9kATYGMpGgAbB0WUTFDxnIhqo6baw9xjmZIHoPrjGOd0Sw5x7BXo+0hLdBMKVJw1faKZayqQlNfiliFZv/W8ft0+p76gs4Kn34A/JWfEZ1O0dQX4gUAiW+ODxe0DIwwxHckgzVoKRhqRLodROMHz/YaReQmuSvIz5dr+wxEJ/CK7nglcXsykBbziu64/AXpENs4OhlJNKDVKQz5zQcuim7saKlTs2RHbsOdBPx3joaUoyU915tk3AHBk57iCJzC59tiyfCZGqyb9mZHzcY/bffia1wL50sTapTCn3UMfVG1hBzGGUMbTtS03D8ZWD/m54ISkzOhSaCH5CDmQ9TvtUx5vvJgOqFgPHNTRlxb0HIxWMaSx54nGQOLQgOJJLCE5bUjFBKYsQgBCkfSM0GM1gBDMTgkYTTrgDVwIEGeyWBtYCCtDJaRYLfggdbwJnoQ2np8YP4PWELy7apgrkCzCbAgDIMxsJwQbQ7YPRqygBJshpoVzbDXdWz2h2KVlQ7MmBodKw13LTUUpFWCsawfBePepKRVhFP41qvs+Ls81m8wGk6KQH+BXYfawuryFet4RgNdkYJCrlAxNMxq6Q3rSMtSkCI5vsDwtUfrf0N9BPTJUZO2e5QnK+TfRmlbV1B6NIZoVlDEUidR44XWTQX6T6kTi7DMM4ZWVpNZ41WEhfYAy6YmaAPtJTD8uz0QGhcsNiQsV2BVRLQC2LtxEVuqUtm2KhveUtVSCc3eTWy8xqQSuj2u2RPaUJocokm0KuJdXHMPExvkvtdsda1B259RN8jUoe8AvZdmFXjwsdS6C0PF3ajdju5jQ4U07nS3ideVt04z7tBBTKhSWNcaYP0gphwRTYdh22h4NRmFY/XQ7644Vq878G8cV/LCf6wi1l2SrLy+6RdL2UqLJdOVV2K08qKPW28Zt/KakFtgJvICM5m/wGTb3vHV6teypa8rL33dZUvfl3P5dfSU+/4BDxchJlHFapAAAAAASUVORK5CYII=",
  "clock": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/u9fUReHMigX13sq+72NfL5+HM4uHp9fIzi4fO6OPd7+zs9vT4/PtmqKXd7Ov7/f30+vnS6uXh8e5Vnpuqz82Iu7nl8/BElZGZxcPw+PauoZKHAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADZklEQVRYw61Y54KiMBC2gIi6xqF3UHR1797//S5BXUkyIYFj/hnDl+ltsRimr/166Ti27TjL9f5rMZ22q90RODruVttJSEuXfR63xSNNyzJNH0UbsxN3ORbvsKGf5UVZEY6qssjpH5vDCKg1ZSouLgSlS0EZdNeGUHvKVZ6eiZLOKWVvYyKs5VCokmiopHCOpdU7lfB6Jlo6X2NwNcytANqKGFHVAqyGsKiIBTGmKxVVra4dxCUZQWUMtqXGupBRdIlhh6PtIK/ISKpysHF9xaOxKFqMoa3UMnpNkjSeSlLEpluAvxhOFGb+qSM/CyMMsQQQ/M1y4SrfS+oX0Jv8OsE8xLUEhbUy1M8JoR8ZruXdbS8r36vfn2e3kNIte/8OPdkIfUE3kpBJ8JLroycvekkdJJKgm17+glyI7aj7LLgLTHj37tyPhKjP4ZPfXBCi6BuXh8GF3V/f/GkK7m+OhlzgS3w+ikSmBd5yOPxqLOX1xa4HzeeAchN+fjVMnX4isLZ5+2vMacxjl4O+iPQgGLxAzjE8i+pSyGHMJ/yGqMFIw1gPuY8KWL7UzwVlIqtEBHsqNeFD1H1Kyav/R3pVBuu4vwkm2HbpohAZCzwdmOeLrBVd8tjxTsbevBMdGLnTazVvT5bXjlAJT/qeHqy7xwUoHGnPBLGo2prowToJODPFYNGEwSWfUPZuHCwS7dTCngY5p3+WaDwTMI8lJ94Ca+qyj/6RL1xRgrFnOaU9qNs6XGB6kv8owW6CDCnNtzxYI3usCoxptxHAbM7NEhXYKfuDgCVclbKNwJ6VJfvWgpmImbyKCQeHiWliAJrHZTjMACau0YcLh1zDxGn7cNmQ05qEUx8uHAonk0DHyhQa6CYpCGuP0BRkkhwRUiRHJG3rWVOlbYOCIpOqoBiUOoJlRrTUSUU4lIqwSANFWN8eiArrsgjeHugbF4GvQGb9t3ExaKnkPlDZUqmavRpr9mpNs6dsQ33zNvQwtUHOmqEGmRm0wpvXCa07PlTcsKHiph0q5h132CCGDsH8IEaMBrH/GBFjbOyfPLyiQ78941g978C/sGyFFSasIuZdksy8vnkuloqZFkumK6/UaOXFmJtvGTfzmrC3wEzFBWY6foHZbXvVq9WvaUtfW1z62tOWvm/j9tfROvP9A16tIXcYA66YAAAAAElFTkSuQmCC",
  "person": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz83d7OtmqKXL5+Hp9fIigX2ZxcPO6OPd7+xElZHs9vT4/Pvu9fUReHO72Nd3sq8zi4f7/f30+vnS6uXM4uHh8e5VnpuIu7nl8/Dw+PacGiLMAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADiElEQVRYw7VY2aKiMAx1Q8Sthh1kqSiKzv//3xTKblPAYc7TxYZzyZ5msZDjdFgvVVVRVHW5PpwWv2O32p+hg/N+tfuJaanlr1up/7HtILDtj59a+S/acirfccte8/wgJB2Ege+xg+1xAtWafZTlP4gQD599oLYeSXVgX+XZd4LibrPP245RdqMyqoAMIGB06mbQ7kzD150M4v6yQBv4uBVAGpJRCFOAlYyLqeiT0XgxVXFz7cEKyAQEFigbnOtBJuFhwV7MtgcvJBMReqCI7WVN5mJslohtNVnHUlOBT3cAf6rzyOAQv10eRrUXAHrxttHgxc/oNb6UcAR0hlOdxldaRYi26Rks5Se3Swu3bzLRedoNt0NlfLcte3G/yUQCzAltRbeVkrkSTmZyuCKTueVhVohWim5b9Qs8ntsGE7iO9eOVCXOr3j1o6psGZRbpIt2et8RxkttTpLHO/7RBq2s0eKQh03vuyyoDZT3ntoU9ONYWs1GyZ9yYO36iZHZltR1Yd4zM4FxJwtkMjOxuAW+qy6aGfZHlRo5dFu2RG/ed0xH2YVma/4GR0ZZyhcIUI3twF+xq83+Tme3n3HsmRsZcsCvKhY+SscCMm6e4jlKBsF8Ujz0EKFnXTLkBUTK7qGtnCGVkWfOUychCOLOZCSyCknUV6yrdF7ZgwwpG2gmFaz8yaNu1GUGFUziwJO90yugr/Zzyp8j5StyOsM+SfQkfSWXICZIi0J7JpevMPj4sbNU6MUWgPJtMk+cTlYjarN7KybqV1SUDZArIJwJadxCHymcFFmhDZCR6Fyom74gMkg2oWfXKYZkRNsuZKNV1So0RZPLQYPW/LrWxoA/0QkMWtDS59JBQadBK0sm8CGDK0glP9LItJebbZXiXcdukpyDR0RL0LmLLbakSuUXMvfEShBVHQzi5FHOLgRdHpGzfehW/ZccbXraRhpJrJIj5KLci3lDErS7CRphr/U9ErU7chA3xrMf1NPAmLBwPni23dZA7+YmPB+LBxenPKc0k40gGF/FIFenYtK1HspFqYNiTFeHvYW+OMfT4fwbk3KHzje6zXirmve7kF7FgrovYP1wRLdG1/+fLq/DSr8x4rZ73wr/YKABzrSLmXZLMvL7hiyV/psXS2JWXPWrllX/cfMu4mdeErQWm3V9g2tMXmMW2F1+tnn5b+ir9pa/y29K3cm57HT3kvr+jZSPYs5MQLQAAAABJRU5ErkJggg==",
  "scan": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAe1BMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d8Abmn////H5d8igX1mqKXd7OsReHPL5+Gqz83p9fIzi4fO6OPd7+zu9fXs9vT4/PtVnpv7/f30+vnS6uXh8e6Iu7m72Nd3sq/l8/Dw+Pbx8uHqAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACt0lEQVRYw7VYaduqIBDN0lxaZLIIxb3t/v9feLEMwS2tec8nH8EjszAwZ7EYx26zMmzbsmzbWG12i+/hLL09aNh7S+crJsOtPqclfzCWJIw9eEmrN64xl2+7Fp9FPEmJhjThkRhYb2dQrcSiKC9ILwouFuiuJlJtxKoilpNB5Ewsbz3FWNMWVAn5gETQ2eZHvwsLLzn5iPxCwf2wuCVAmZJJSEuA5RiXMJGTybgIU4fd5QFNyAwkFCxzmKsgs1BQ8PrZPIhSMhNpBFa/v+hsLsFG+9iWs22sLe2JqQPwr5kRH1/oflsPxEoUAFr5ZrpwkfODk1/jdNapzs1IcGwyxDVbDivlB76CUCcL1TH5o1JPt03j/KM63890skwbPDZBUA1dN0YGlQ1Z8MI11sniaz2QVfYGjaFrpX5BJPe2mHWKPwcxrubJXR9BU99ckLso7trWj8pi+VMGrqzREDWhV5cvcbt1XgWK0wiJYCs9xsbJ7r5/Hydjb685QPNxsoPvH8bJcgqvQ9VQa5hKdj7VSSvJ5Js2GeFg1O4v+snCd9JKsrBJ4xZZ8QqBo7hfJ5Mc3YcOmQiB8ywXHIOMP4uHB0krGa9TyK6t5GbPurYHrSaewyyeQhZnoVZSUtiLOxPQoSSX7u4+9ICCKQpGOTQsE6H70IMSNmKTc4ICLja7AQ8csodIW1vZmD+BiXqrk90Ps3BvkVlqmt38mbipp5SFS4ZqJmoAUFMDNWlRtxPqRkctQbjFEbVsox4oqEcd7iGMej1AvbjgXqlQL3sY19Dt31yQq4DiXd1RmwrcdqdqxBKsRuyHFpH2tf1fN6+9Tb+F2FbjNvwL09Ki8JMUgSuSIMs3L2GJIwlLUyUvNknyqhaHJ8Yhy4SKgMnaAiabL2A+1d5haXX3nehrtUVf6zvR9x1cVY7+FL7/Pukp+94bcDoAAAAASUVORK5CYII=",
  "remote": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAe1BMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz83d7OtmqKXL5+Hp9fLu9fXO6OPd7+zs9vT4/PsReHP7/f30+vnS6uXh8e5ElZEigX2ZxcO72NdVnpvl8/B3sq/w+PZNsIjdAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACu0lEQVRYw7WYaXuCMAyARUEOjxq1hYKAm8f2/3/hAujUttDisnwT4X2au8lkMiyrxcwLwyAIQ2+2WE3el2iarOFF1sk0eovkxc3nvJZXIfJciKusefMk9sbylnP8LJN5wV6kyGWGf8yXI1AzPBSXFTNKJfGA8cwRtcBTZaJkvVIKPN7cRVk/RFTOLJIjLvStdkcNjyWzSnnkEFsONwWoC+YkRQ0wHWKhipI5yxFV7TdXAjxnIyTnEPj9rIqNkopDYqYlkBVspBQZBGZ7cY212yqy02jcRJvqOp4+N5p8nlRNDT6NAL6V1742RvlSvQCgxJsfw1F56bzpkbMWIbGvGKxWrfGB332cXk12ah+qb9av4bYwGP+ABtLdh2Y8GJzwrOhcU5KleIaLDrvg41RPhflT/YJMy+0dfrXXYXt8rMVHmcGjvsWgZ9EYGBMQ/9ZoyFgvLH2YP+2FsQyWvxYTvbD08IiJQ9oLE3erRcDLXtj2OcK2vbCSQ9dUPWMNGwdjEryb+ath2L4x2H4YVnUuiEzmf4Ftm9/bYRi6IGrLhaSAybZ4JJBTwERb19ZQUMAKWOOdCThjf3cAYxx8LBi1DeYSGk0hWmCSSxqYxGT34DoEc0wnlCuGbWhKzNGJ3roztMKcStAdFpjDbDwsx0AjhZGqaXfArU+eHRzgEBqXW1uyh4ZL0Da/nYLWkk7uJ2vSyZLo7jZrEt1Sgpy92ZYgS3F0hnXFcbhsO8O6sj3cUJxhXUMZbnWuVePW6oabsGs9uzdh0usB6cWF9kpFetmjuIYu/+eC3DiU7upOOlTQjjvNIJZTDWJ/GBG5aex/e3g1Dv0B4VhNO/BP/ACAahVBuyQhXt90iyVJtFhyXXkJp5VXczi6ZRzxmvBpgSnUBaYYv8Bst739q9XVe0vfQF36Bu8tfe/OfV5H29z3AyC7HFBthMIkAAAAAElFTkSuQmCC",
  "therm": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3d7Ouqz83L5+FmqKXp9fLO6OPd7+zs9vQReHP4/Pvu9fWZxcMzi4f7/f30+vnS6uW72NeIu7l3sq9Vnpvh8e7M4uFElZHl8/Dw+Pb2y5NbAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADp0lEQVRYw61Y6YKyOgx1Q0QdMSCyLwoieN///W5LKaImFfzILxjpmSwnSZPZTC1/u+Vc1zVN1+fL3d/sd9kstgd4kcN2sfkJaW7w487Vf7huELjuw786/C/GfCzefs2OeX4QmS8SBb7HfljvR0AtmVKOfzFRufhMQWM5EGrHtPLczCQlc5l66yHGrnQGFZhfJGBw+uqr35mF98z8KtndAeOLcguAa2QOkugKsFBhMRN9c7Dcmam0u7bgBOYICRzQVjTWxRwlFwe2ONoWvMgcKZEHGu4vB8WK81Nu02gOhrbAbazKIxeriClLkZhuAP5DPr0dpVgVFQWAN76tDLgjH56PTwltkiHG6s1hV+SzpFHplhR180D57fpKtx3q/DhkEOfGWTl/LOgg9A1do0Zyxer2OVepdod1r36Bh+U2D2Tndm4p91pylnLrnJh58KxvBqBZlDKvdy8FA8tbN8oAdz+6YHQ1GjxUe6v//YmdPvW5wuTJPQ/2ncfcwWC29cS6mT3V1pKvTjYYjMFJ6edE5oBoqnOqhuFguPgwb91/+XewiwjBhnB/B3ZKy/grGAvBpikXvhKM50HxHcxviscWAiWYzXPqCdaS9iO13KauHSAaAZYgvBAJCgd2ZwLHHAHWkbZ8/9qBFSsY1zFgkrRh9VmIdizJ/TFgkrRYBJaMso9xYJQ8GG11IjFHg7ms3k4KppE0GwkWMKJNCkabaYfvYLeffRZzRqUvYGR/kmAkNdJjS1MBJt5zNTUo0vIGEvKzEizm/cmKFWVjSaVT04AF41swM06VbuPpRCR60uWy3T1Vx37vwxKdKEFp23PNynoWnFLhtaYE4cUxFpEU/OjQcoWdojiiZbuSx0pZv+z2X9TKso02FM6qpM0CIc1b2OpLNhS01Z16x4UULXSqbHVoE87l8VSC5S10rW7C2PWg44NsIA1bbaz2v14P0ItLKClV9kp+IY1HYrlWXKnO3bkkDa3SljXpaBPu3ysuew3b4890rQnFDOU1tP44mZNlI+sphl6QubOPdfzKFpHx6gsyD2iEDgFh8jL2pPGAqzs6VBQijmWRJDdBN8seMlTg407/Zk3r9Tnu8EHss3jYdX92KoYOYtSIWJ3b5EyTmByGF8OHV5sNr1WsGF7RoV+bcKyeduCfrTSAqVYR0y5JJl7fiMWSP9FiaejKyx208uLKTbeMm3hN2Ftguu8LTHf8ArPZ9tKr1b/flr7a+9JX+23pK4PbX0d/C9//qc0in6XwCOkAAAAASUVORK5CYII=",
  "home": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXL5+Hp9fLO6OPd7+yqz83s9vTu9fX4/Pszi4eZxcMReHP7/f30+vnS6uV3sq+72NdVnpvh8e5ElZEigX3M4uHl8/CIu7nw+PaUeB8bAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADaUlEQVRYw61YWZuqMAwVBRF1rGGVbRTEUef+//93W3CUtgnbx3mYBwaOzXaSZrHoxtduZdi2Zdm2sdp9LaZjs9weQMJhu9xMYjIc8blfRM8giOMgeEaFL544xli+/Zp/FkZxyiSkcRTyf6z3I6hW/FB+dGEoLhE/oLMaSLXjpwqDMyNxDvjx1kOMNW1OFbMexJzONnv9zi28nVkvzjcfnJ7DLQGKlA1CWgAsu7i4iREbjBs3lXbXFvyYjUDsg2XSXBc2ChcftjjbFsKUjUQagoX7yx/Nxdl8jG3ZZaPr0pYiMd0A/CM/KI/Hko4CgJJvpgM36u2kOnJUCZ0hjqk4rCC5smONjDS1kNNtRzv/cT++cH/QQWgbuiaNvH4Lnt9f8ff7Shq6bukXhERt5/WZToydGlKi6kP46JsDRBV5nwM9ajYPfy8A563REOKu/2k73q0D8YMHNYT922MBmqnK1zK3erT1X776mMcQuzwyDGcfmqZqoBqGevwdDw0RGC/3I0XZ5MIJz5QSK1GnsTIkwohlaZPDFRaCTS0XUXcYserKEt3OZa2JapK5987Kruv+7mrxFLp2gHSgX1qKpAc1hQOfmcDHInbvktem9nP5oQ8mF4xC/1mOhOZKXq+UihDteJFHmhAK0ELN3L93JLdGvNgNeLaeNBVU9ZNVTcBbT588be12YZ6aJPJUMjdr569bl1mlFEPA9VYic5sK0sgqyd8NWV0krkxmSWl2La8MIfOk6L3IXi9/upSlkH2+dfW0zxUyteVZspkUmcyGk2k+08jc0wv594eNJpNTQyG7HhVcaTKRGitEGt9kpUpW0mQiaXdIL590MlFOWqFP9ZkodF2CpkWzliBEHCflWSOOiGwPrABEtpGGMqw2sYaCtLpBqoG2OqQJe/165hFNWB8PxpO9xwN9cBlP9h5c9JFqPNlnpNKGPVGSD5rsoXWm1rCnjaF5fxPOlTF0Tw7IdS/LPAKZ1gmlAVkENNUyvgtex+iuXiqaMYiGPNkqlwr9upNnNFWWd193xEVMFY/ERZH0XsR6rojdl+HljJdX9NJvzXitnvfCvzAtgLlWEfMuSWZe3zSLpWimxdLQlVcwaOUlDjffMm7mNWFrgRmoC8xg/AKz3vbSq9WvaUtfS136WtOWvn/Bba+j+8L3H1smIAzPafmYAAAAAElFTkSuQmCC",
  "bookmark": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d9mqKXd7OvL5+Hp9fLO6OPd7+zs9vT4/Pvu9fX7/f30+vnS6uV3sq8zi4fh8e4ReHNElZGZxcMigX2Iu7lVnpvl8/DM4uG72Neqz83w+PbLfNDHAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADdklEQVRYw62Y25aqMAyGRUFEZ6yRlqN4RET3+7/fbgvO0NIDOORm1tL6TZM2f5PMZmb73iwc3/c833cWm+/Z57aar7cg2HY9X31EcgL2c1zED0KShJBHXGD2SeCM5X0t6c+iOEmRYGkSR/SL5dcI1IJuCscHpLRDTDcYLAaiNnRXEcmR1nJCt7cc4qzrU1SCLJZQnO9a4049POfIavkZQ2DZ3BygSNEgSwuAuYlFXYzRYDtTV/XhWgNO0AhLMHiunnVAo+yAYa2mrSFK0UhLI/DU8cKjWZSGVbT5aB9bTxVnugL4Jy3LQqVl8ikASPfNDeAsLLmddlo73aQbErhSwAphU9ed0a7C9grxum2k4O93FttLh9B1dCk6GXJn9hrjAQhFR5cd/YJIyO0bXX3UH+CRfi2ELY/gV98CSHqraz2s7v0vAsGPRkMkrt7LfogWykFDKIKvn4iRv8LIO2orwPlfYTmG5lF1ehqmgz1P11ANQzE4bfgPw2D1pYGoYIfmCFZy+HWw8LLTw+gRrLhcxINgYUk/LXVuUj/nXBOTIbCMXfxLjXQwwnVtC6kW9rr9ZDRL/csTaWEpbGnNBBjpYHeaoS2tYgn5QnoYwuBSwSi0MEZoaFxGbsgEK2BDkzzWwl5v7brvuumohsU02R14aGFcPnbX5s8emWEPem19OTGF0+Rb4gJWIQuMUL01wxqaJNR6mNe/ZsI9O3JWmSEbLKEXzQbjtDJEg2AWNzlNZH0eM55Jdj1rYcarMVgc26thurSjYOzSmtJpFIylkynRR8FYohslaASMS9BQcbTBGnEcINvZ/W7NgEa27Q/Knb4kl6MF1jwotqfuVTapXr5MsPapMz/Cdafsu9Z62PsRNpQHWVv1VVVb42W28kBfuLBgMXGkj1Ld1Lg8dKbCRVdStcG63NsKsCGXN3NJ1Sv2GOx57XrGfT62oXv2YJ1ir1eG/tbHlaiKlbpCzjsb6xXIb9jp2S+qVDChQGYHmvZg72CJ1oZury/dpaaCB+eYqTOzCd1R31RI7Q6tnipTolfCq9Brd1gj1j3RzNzKZcZG7A8tIla1/R83r8qm35uwrZ624Z+5HsBUo4hphyQTj2+awVI80WBp6MiLDBp5sc1NN4ybeEzYGWASeYBJxg8w+bRXP1r9/mzo68lDX++zoe/7cLvjaNvx/QceNh3B+BrfsAAAAABJRU5ErkJggg==",
  "auto": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3d7Ovu9fXL5+FElZEReHPp9fJVnpvO6OPd7+yqz83s9vTM4uH4/Pt3sq8zi4dmqKWZxcP7/f30+vnS6uW72Nfh8e6Iu7nl8/Dw+PZNf26EAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAEHklEQVRYw61Y2XarMAxsFkJI2oLYzRbIRtP7//93bTCLbGNCD3pKSZhKY40s6eNDb1/n3cY0DcM0N7vz18ff7bg9fQOy79P2+CekjcVeD57pbxzneRz/ps+APbE2S/E+D/S1JM0vNrJLnib0i8PnAqgddSpIH7bSHil10Nq9CXWmXiXx3Z60e0zdO7wT7N6kULk9YzmFM/ezvNMIf+72rN1/ArBmnNsCPC/2W3Z5Amx1WDTE1H7bfmio03SdIMjtBZYHYOynsR72InsEcFKjnSC52AvtkoCh5itYjEXRAhXaVhujPx2p4kyPAP+UP65L4kaO40QVuRWqf5ADCPm2t+BHgZQRhjOYW3rdV57rlF2GWHuBsKcCqnJkIxyupJ+5b0+cbmcF+UUP5YYhCavex2uDcaWfvP4QxoEe5CBfHOhad+R7N8KfFRiMBnoY1S9IRG2371WZcKiv1r8Mg90TGOqbBYKK/CbEKFPkSNmgvRCYHYPV12hIhFfChmp1chVug4bA7AQ+e8ZiRYzlZAK3biOwuGPtCAFm7MZ+fNPIIeTnOoDdA2gv1Y1Qw7xI59dAwxjMTmHD6X9IvwyxpFy3VqF5Y4labZSY/poRgrmnlLst+aHLTQSjR3BsygWOspIIy3hq9eE5Emcszm1TE1GSFU7nBo4plMGQ/3FT174BybKUHCvaVwsUJjUsjwt8054JApEfgbEr1/dMzQ1gTwsGKj4+S31bfBJFQ8GZsiecqchTIfsjXFBZ3GU5m3r0BHY0ZX8F7QkeNLrxmHt6sF+atqYoTMFubdxEr7DmOM1ZsKo9SHak1SyYAdqOoO5AGGit7RVoos2AsTQlN2pEUqwCTB+mN62f5ZxdMdh1BkxKDZSw+A5G2vALOTV2uvaO3Xck40aai6RPx0hQCkvas+ouHwl14MlD9YSIAmNyEoUu1osQn2wxUqwrCV0sQVk1qjI4t+qRnzdRrE0JEoqjQDm+h7OyGBNQ2FJxxGVbSKxQo9hQ4H8rXSgtWBdmWEzkciSJq71Q8FXnaR2avg35VYcvYR5mqC2rrFRGnhDlRm4POs50aC+5fejbA9S4eLwncSpf55eQ/UPjgloqBnZ99f2hQq5ERerQUo2bvQaM96ClwrksUpEwavbGbWgL1nYETvTylf03EYfPkWPjBpmD8f6QVdnu1Pz6ytXxkmfFA5pPuta9A7P9vi5GFe3cQ7f7s/IU89NROVT4g4A9opgpqkx1l5sT407puEMFK10se1IrB2Jh3GGDWK4a4IobaWaTyCVlPXErwXHRiOhrh+HtisOrcug3Vhyr1x34P/YGwFqriHWXJCuvb9rFUrrSYundlVf81sqLObfeMm7lNeFogRmLC8x4+QKz2fZOr1a//rb0NcSlr/G3pW93uON19Nzx/QfkBiVCfg+DjwAAAABJRU5ErkJggg==",
  "power": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX1mqKXL5+Hd7Ovp9fLO6OPd7+zu9fV3sq/s9vT4/Pu72NfM4uH7/f30+vnS6uUReHOZxcMzi4fh8e5ElZGqz82Iu7lVnpvl8/Dw+PZFgzXnAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADuklEQVRYw61Y2baqMAxVFBH1WMpMEVTE8f7//90WHCBJAV3k4Zwl0m3G3SSTSbf8rWdTyzJNy5rO1n+T32VprLa8JduVsfwJaWqr4/4xfoRhmobhIz766ok9/RZvs5DHojjdsZbs0jiSXyw2X0DNpFJ+fGCkHGKpoD0bCLWWWkXhnmllH0r1FkOMnVsSKmU9kko4a97rd2nhec96ZX/2ud2jnMH5cccGye7IudGFJU2M2WA5S1P17lpxP2VfSOpzc67HOrCv5ODzFY224tGOfSm7iJu0v/yvsSSaT6EZXTZer3pLiZguOf+nPeA5jqePAucg3+Y2P+ttcR3H7coQew4cdmS/grFjO93W3c7vAZNBaBq66DKyF0waumjwF4/2Q8FOXkOyZ9VH/MNvNieqKDllBNjJaUlQPw25/eZoHmGsXCJcMZjXBnu9EfHN22Mhwqo0EH1gl9fr4ctrS+7vSawi14GJoJLkw5U+ry/VKeawTJ1wc6bVDJVXzKdP98OizAv5fpkwPdhb6U+J2rWVyP1lGwuCuepreCaqEtdAVt7UgYBpwVSgnRuy06g4ESRZoOzImB4syBop9omn4rUt3yHCAYwDwaq/AhQo38qeifsg86X3i6QbjHiH+XwuCeOIU8xj3WDVvxMkorUscuD/i3JxJ5hUKW+m/ysCM5myj/bDAvNNAyx7gshHRfulh0xbCxRmjq1sUVCQfVIEhNNCYCeiWAhyvCKnKTATpNkNu0xVRElU7w3cUiYC83A+Km1B6KrM9hAYNPNehwvkHn6CwCifUZoREpBgMDUE4TNCclRQKjVg0t4o6iO6DxQAlbSwnDJcw5QIyCxVOcFCT3ChUHJBcVKFjiiopMJJBbPEFITIURA0iuSGnFGTI6RtFXS3D8xFCVTTNrpQLv2q3bBj6wsFXXUqnkWn14ICxfJ51eFL+N4XUKX7nb6EUXtQ/bC+ia0qrmh77N0e4Mal1bWQ+QpZ5N24EC1V1QTc9XqhX/q0VESzp7zilETB56VDeLTR7FFt6P3ZOoEw1n0L1HnfUIxskEXd7tyzd5IkWf0L2JutBlkFFLXuV/fZHpaeOJ2EVz4/utee1p0cKhLhECKSvqFCM+4EomgjFSIYMO6oQYwcgjPxMs8pRTZsEOsaEZMgz7I8SLTDsDHi8EoO/eaIY/W4A/9kbmqi8MMqYtwlycjrm3qxFI+0WBq68goHrbyUcuMt40ZeEzYWmCFcYIbfLzCrba9+tfr329LXhEtf87el7yu4zXV0X/j+AzYDIB2P5bavAAAAAElFTkSuQmCC",
  "filter": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAclBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d8Abmn////d7OvH5d9mqKXL5+Hp9fLO6OPd7+xVnpvs9vT4/PsReHP7/f30+vnS6uXh8e4igX3u9fXl8/DM4uGqz83w+PYPlz+tAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAACe0lEQVRYw81Y6XqqMBAVZMclDAkxCFht+/6v2IkUCBRlm/t99/yShpxmVjJnt3uPY7y3fN91fd/ax8fdegR2dIIeTpEdrGKyQr2dV/IhhFJCPGTF9V9CaynfwcNtmVQ56yFXMsMF77CAao+H4rJkoyglHjDcz6SK8VSZKNhLFAKP580x1vGRSrEJKKTznUm/o4W3gk2iuHEIJw5nA1Q5m4W8ArDfcaGJks3GDU197a4IuGILoDi4zmuuki1CySEaZ4sgy9lC5Bm44/7ii7mQjY+x2Ytt/LV0JKYBwHf3xj2ZwN2IAsAg35wQbs1qkl7Pk7imSZchoTNwWNWsfZ1n4qvZUfXTLe6cn5xnI+mCYBrqdUam2oZLWuMDH5rf6QUfPprf2hNpZ6hn9C/I2trGt653k7n1TWLuv+v32qrPoOtvIbRVdNdnYdNkTJ+z/acCwrZHQ8bGd7wh6y2xDA6tx8RWMtF4LQBebCUrONQfVcvsYSvJmATr1/3ldrKyDkFguH89GYYgeLYLSUEmn80jAjUga9L8TQXUSyaZePa1E+QDssXF+SxQOOGdCTijIGMcHGwYFQ1ZBTEWuRySXdqGqt302Tx8/lnqkUksdgsejCKa7IFp6xuFuYlMYL8lJXN7abaBTGGikZL9vz4jTQ3SpCUtJ9JCJ21BtM2RtG2TflBIP3W0H2HS6wHpxYX2SkV62aO4hh7+zQVZB5Tu6k46VNCOO3oQU1SD2IYRkY+N/auH19Gh3yUcq2kH/p3jAlBJEbQiCbF8UwtLkkhYmit5iVmSlz4cnRhHLBMaAqYYCphiuYD5VHtfS6vHdaKvOxR93XWibxNcU46eCt8Pk+Ai71oaXKwAAAAASUVORK5CYII=",
  "plasma": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXu9fUReHPL5+Hp9fLO6OPd7+zs9vT4/PtVnpuIu7mqz837/f30+vnS6uUigX1ElZHM4uHh8e4zi4d3sq/l8/C72NeZxcPw+PYAFYi9AAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADyUlEQVRYw62YaZuiMAyAvVBRZ2q4D0U5PNb9//9ve0Ap0ANc8mEeBftOkyZpksVCLz/H9XK3s6zdbrk+/iy+l/3q8Asd+T2s9l+RljZZHuTxOwyTJAzfcR6QJ/ZyKu+0xcuiOElRR9IkjvCL7WkCao03FcR3JJV7jDdor0eijnhXUXhDSrmFeHvbMcpudhiVIIMkGLfbGO2ONXzckFFujwBsw+ZWAHmKRkmaA6x0LKxijEbLA6uqNtcBggRNkCQAa6Nm3dEkuQdwkNMOEKVooqQRWHJ7BZNZmBbIaKvJOtaaSs50D/C3/YXnNOIJD8mf4eMEoOdvGxsezVvH9c+tvBpUeS5Rxt/4rtN6iL3pGSxv3mXnrtSbcPHH7Cm+yJoVedfdjq3xnR6rYI//kM/VpfPKaQ9BVHTbKkl24F/cRl5shUf085F3rR9fyHe3VXQr5C+IeGzjX/ne4MzolkrhAaH7POojaPObDTyKPLzoMmB9qFrXPp7/0xBsnqMh4r9xxO3zh+wQK/GZKxgNoQhO3GKhHsYO0UdqWNhYbQ/BTQu7ssMrNbBbAOxSXYo5TAKrak+4amAohmVt/rsO5hU1rNLB7uwI9oL5ZTCyqvD7JuvD8BHsabqIdTDq+tnAZANYTJPHARINjLr+KxuYbAALaV77hVQDI775pCsrPSyFX1wzQYDUsA+zfDEw2QCGAtjghJGrYdT1rzTGShMshyMO8lgNezIKMdmrl3sHsBgH+xLeShhxfd9hC/u5dwB7Y7fdCYHZg1VNPn1Kcu8AFuJ8q4ZR17/wbNbLvVKY1XEzEUZdn+6CJ1i6xT9yWIIdTQmjrv+sKVeP79VFaphSzaKjG1e3UJ2mzmZe1+jP5hKskAamdI1XB+ZyD1bBiGuonZbXCC/mIWW9QY3TasOJSUnXNR6sCyd9oDdXacGU/BgC3ZCC6kBwaRRcTCnIkBzrCM2I3To3vTw5GtI2M1nWur42bZsuFFp9FNJ7ZnihmK665tosvBFXnekSvkqvTdUlbCgPStl9riwPDIWLz2NzTOGiL6mYyXxHD2tLKm2xx0z2kdaSsmJPW4aWZ2kt2S9DT+YCGSdYv3V958XrZk2BTA5UXrpfKsH1i15VryjdlU3FMxPyW4+laipU7Y6fYZuVjQnF3Ktrd0gjlgwbMd5/afqzYSP2Hy1iIGv7v25epU2/NWNbPW/Dv9hYAHONIuYdksw8vmGDpXimwdLYkVc4auRFNjffMG7mMaEwwAz7A8xw+gCTTnvVo9Wf74a+Vn/oa3039G0OVxxHm47vH10TInT3yze9AAAAAElFTkSuQmCC",
  "ion": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX13sq/u9fUReHPL5+HM4uFmqKVElZHp9fKqz83d7OvO6OPd7+xVnpvs9vT4/Pu72Nczi4f7/f30+vnS6uXh8e6ZxcOIu7nl8/Dw+PYYETuaAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADx0lEQVRYw61Y2YKqMAx1Q0RnLGFfZBP3+///d1vWtBYLDnnqMPa02U7SLBaf5fewXuq6pun6cn34XXwvu9X+CJwc96vdV0hLg233bukrivI8il7pzWNfjOVUvJ8t3ZakeUE4KfI0of/Y/kyAWtNLeemVSOWa0gsa65FQB3qrJLqQQblE9HrbMcpudAqVE4XkFE7fKO1ONbxfiFIudw8MxeVWALeCjJLiBrD6hEVVTMlouVNVh821By8nEyT3QNsMY13JJLl6sJej7SEpyEQpEtDk9vImY1E0T4a2mqxjo6nEpzuAf8LPnJFeABDibWPAHePEmWWapls+/TERYmwEg90Q1NM1OwnVcDc+3A7Y+L5lcmL32/zQagUdQp2AFd0iJc/1tdwwyMoaLeusF6IzQqzoFvEXJF1u+xVW5pOT/SDOo7plpgC7JNDzmwFdFjmV4c90RRcP+nfANj4/qklIBEbH0ZB0n9le60QXJ7oI2BeboZ8UPkjgp7NY1H5kEKZPMBjJutWwRK3VduB1FrM77/VgDrOiIoIvHtRFdYk4rOz29WDVCbHiaiksG/N3Sen0XkJg5xF6XmsX7JD5faZl4zJm92phEz4Qhlywq+ii1zKm2x6hKQgL45Io9VxVnJjPARZVvHaEYg41CzjSngk8xBdfO4AQDzaUMBD5fB8ajIgONMlxpZQF7YmazHWUBJzSZF/CC335nE6+XbJssLJYgviiYav3ialIdB+52X1K3KmLYMMUZPPxYp0kYBrwHYFAjm5Djk5WY5RZEDZUfBarlPYGNkDbFZb1qG3lV3+5/huYoCazlqSgPNkicPgTLUdhs0reSh2LDlylmhNtEYwPjYEiHOCq0meeeRJCYz3Y3jlclrliaNnC1VjQ8ukkl1hUqT2hFNKJS/QBCdq04CTkSwNLdI6CkBKlzW8jtsVJ6NvcERUFceTYu55xIuYS9yxSZvjgyKQmx5XMAzH3wzFgNW3jgjIANkbNuqDgUtfoGMfM5EEcn3sHnD87oCl1XBEmAj3YY0OjLcK4PWipu5VyZNB27QFuXOQ3U6dT17hwLZXUZupE71sq3OxJvamkINTscW2oHOwzOV7QxfgGWZIBREHbXIPMHFp8yM03v/AFRWjd+UfFgAyWOuFRIT53huCesiL89txhD7GRj2BH+RD7wxPRkz37v368Sh/92ozP6nkf/IuNNtoLylHEvEOSmcc39WApnWmwNHbkFY0aebHLzTeMm3lMiAaYkTjAjKYPMKtp7/Bo9fe7oa8mDn2174a+rXPxOFrlvv8EjygjPsqthAAAAABJRU5ErkJggg==",
  "uv": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d+qz83d7OtmqKXu9fXL5+Hp9fIigX3O6OPd7+zs9vT4/PsReHNVnpszi4e72Nf7/f30+vnS6uWIu7nh8e53sq/M4uFElZHl8/CZxcPw+PYbfXEwAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADqElEQVRYw61Y62KyMAwVFRHdLBHKHYbiZfq9//t9bVEobargyJ+NYg89aXKaZjZ7bd/bheU4tu041mL7Pfvc1vPNDnq228zXHyFZLp8e1uktirIsim5pHfIR1xqL97Vi05I0y0nP8ixN2IvV1wioBVtUmB4JaseULdBdDITaslUl0YEY7RCx5a2GkF06DCojbyxjcM7yrd8Zw/OBvLXDOQT3zeLmAHVOBlleA8xfYTGKKRlsZ0bV7K4NhBkZYVkI9tKMdSSj7BjCBkfbQJKTkZYnYOP+CkdjMbQQQ5uP5vhgiuzpGuBf+wN/gHW7AKDE29KF8/PtvvAGWLHvIsRdKg6r20/9eIPsp51Q98NtKzu/HAZWypsgE111JAmhpyD4Zb/+DVB7vDpRORVWkn5BouT2ns3Y49uHvDok0OmbCxn5CxiJwG01GhJsRrBHLcC+k8BX67EIA3thGlj09NoawsNfwQ4hNIeqhWgYfRm4BdUmpGA93I8kJd2/MIqlqNuwTMgElojAnY9RarOlQjw2kE0BFgld20E+BVgOO1YzQai/8av+c6U++/qcEJZMMGptvGKpLD9fPO8iP7Ncr7RJNWxZkqdokMnbH3teLL9HQy1lyW7BTR0ue9Kngwn5LNVZNxa2jpaYIpWur8B8D1UORwcTJE/kFRg5IUQ5mK2GmUYSAcOIZizQVDCdJAaGEOVgKs1YI4mBCaLxO59RnaQghY31wkeAqaFx8WIR3hLT673gRy7thti/ftwPZBEaWtCKz9HYi2m7IwWPdzb7uTwq/qV60GLp1DuCOPGA/b13Qyy99Hzi6YQmugzmP8Aqr83YWPXXM9FxCULAOogKyyYhQbg4YmCXZ9CU+GFnm2QbA/MfUSNEwyDb6IGCgYnQujbxejEcKOhRh4LdGxSO6RuOOvQQRsEaflcsR9pD2FQeaGDC8xUvXO7G8sBUuOhgfLQsMM1uCxespKo67agkfz8qkICYSyqk2KOdwshRdWnAKmIu9pAylJ9mXklVhb4KrFjzmLQwpUBuyXlFWfIcksTyx0O0s18g8w1VE/TSlWO/fYHVclwp3XuXCnme92QraX+pi49jvO60E4OYM62UTxRXjaRy3eEXMUQ8qF4jaiP6RewPV8QQu/Z/fHlFL/32hNfqaS/8s6UNMFUrYtomycTtm6axlE7UWBra8ooGtbz44qZrxk3cJpQamJHawIzGNzBFt9fcWv3+rOlrq01f+7Om73Nz5Xb0u+37D2ncIb+cujcLAAAAAElFTkSuQmCC",
  "pump": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXu9fXL5+Hp9fLO6OMzi4fd7+wReHOZxcPs9vT4/PsigX2qz813sq/M4uGIu7n7/f30+vnS6uW72Nfh8e5VnptElZHl8/Dw+PadlSRoAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAD8ElEQVRYw61YiZqyOgx1Q0UdS0sB2RcV0fv+73fbAtqNAv7m+2Z0lJ5J0uRkWSzM8ndcL3c7y9rtluvj3+J72a8OZyjI+bDaf4W0tOlx7x6+fD9JfP8V3j36ib2ci3fakmNBmKRAkDQJA/LF9jQDak2U8sIb0MotJAra64lQR6JV4F/BoFx9ot52irGbHYFKwIgkBG63GfU7sfBxBaNyfXjQHlFuBeE9BZMkvUO4MmERE0MwWR7E1GF3HaCXgBmSeNDaDGPdwCy5efCgRzvAIAUzJQ2gpfeXNxuLoHk6tNVsGztLNXe6h/A/8JUkEErxtrHhQ3ksj6J8UoTYG8lhd+WhMnKcqJyAdhfD7ahxPs4cIhmedAm8oVuNkU+HyXOSoVuOv2Cg5HbldFJNyPoAfvjNhkoW1RQnjunvehzNh/abo2Egf4uI850GgIa8RGgcLYCnt8d8+ctL53tM31ymqLbt49WTPea+FWIquuNe82BbVJcKh+XUVbn63iAhXHbuv2kcVqhamlPUbq0MNA67DP5Jtb00WL2CPaOLcMhhnKK822jAXLBi54pxYqJGWK58UgtYKprPeO0MUyUlC/HBgk/SuMsMCS2FZ9IzQU89KDuE+wc9loLmwQ0hDIF8MHWQwjslPYxELBntDo8kyUPZ+5oY7T9mWFn3I6KFJNmX8MUrNhBUiJ7FbQRfqJ4ug+Uj5kXCdickZqx6/+PKuA05jJiasXTrPuFbEezZ+0an2pOSCDGtBWNoSASz+DDDwxxBlcK4qjDowUBd1EKVskQw1FuZF6XGzvLzlKspeZZoZt3RNHmNpAiPPx7Sgyk+y5mb2wJQfwEmhEbZaRZ3oFKBMZpJQ0MI2v4xpFZM93N3ejAatGI6RV1i0ruLqlJMzwiYwGg6iYnedMaUcgUu22plAKOJLlJQ3J/JWzTE/5fYBMYoSCTHD2mghuciqtg7WLRgLTmKtF19XI/zCvGMWQETWEvbYkFhx2RKZqU4A0awtqBIpY65PhOSHTHyKo1gXamTi3DrevetHC4ciWx0YH0RltuDlpmjZ1wjVMddmxYDI9i7PVAalzpyJIlquSIUA42L2lJhV8QqsNKKVEMtlabZQ0XWI2UF0jSo5VCzp21DAcqroqhyhcSZ2pnchp7MDTJ/vnJ7aZ6Ro/CT0CDTCzXNTY18IY2pddcOFWIxES7EOFToxx1u7uGbAheNjDt0EDMNwagXPGEQ+4cR0dON/V8Pr9qh3/rhWP3bgX+xscy3MGcV8dslyY/XN+1iKfzRYmnqysuftPKiyv1uGffjNSG3wPTlBaY/f4HJtr3Dq9W/75a+lrz0tb5b+vaXy6+jx67vf9m1I3E50tJlAAAAAElFTkSuQmCC",
  "panel": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAe1BMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d8Abmn////H5d/d7OtmqKUigX3L5+Hp9fLO6OMReHPd7+zs9vT4/Pvu9fX7/f30+vnS6uXh8e6qz81ElZFVnpszi4fl8/DM4uF3sq/w+PZlD7HaAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAC2ElEQVRYw7WY6XqqMBCGRUEWtwyYQFgVqz33f4UngCzSDBCafr98BF8za5LZbKZ1OuwM27Ys2zZ2h9NmvZytd4YPnb2ts4pkuNXPacGfjMUxY09e0Oob11DlHffiZyGPE/KhJOaheLA/KqB2YlGU50SqnIsFuruFqINYVcgygipjYnn7JcaatkDFZEaxwNnmrN+FhbeMzCq7UXBnFrcFKBKySEkBsJ1iCRM5WaybMBV3lwc0JgqKKVgmzsqJknIKnpzmQZgQRSUhWHJ/UWWWoFEZbats49tSSUwdgH/9G6k/o3QQBYBRvpku3NqnfhBdZhUFfp8hrjlyWNE+u18W6t7+ovhMt0PvfP+yWH4fhKGh+97IoLLhEczoUXki6A3dD/oXhF1ti7eidD6IafVeV/Uh9P3Nha6KUvGPjyUp8RAvdn/KwO16NITdO/5w+VMKBk4jJIRj5zH2WxhrveYAzWSwdDJfP2EZhWZTNYY9rId9YxnxLYERDsbb/bkEluL5lUpgeRMCZ+D+AcyfSdYRTITAqdsFx2DXn9l6xWC8bh4exBgsmAjiGMbqvnaGRAcsgbM4MwElOmCEgikaRqEHVsBBFDnXA+Oi2A146oE9Rdrag8L8FYyJfjsFi64/FE3CrI80W18BYpeyUFiKblFRisIwM8n96yrV150o+0ytOb5hWGoow6rUwJJWGVYlLVZOyrCqnLBCV4ZVhY61oDqa5av++CrfIXyVaDTrFoQ1xybPyvrLst29SzzPmuaItG1VWNO2kQ1F1cxmQ0G2OsUAvLc6bBNWg7WbMHY8UIF1xwOtBxe9Ryqthz0dx9Dj3xyQq4DqO7prvVTove5UF7FY10XsF1dEKrv2r768Si/9lsZrtd4L/8a0AHSNIvQOSTSPb5rBEtc0WFo68mKLRl7V4vQN4zSPCQcDTDYeYDL1AWY97cVHq6d1Q19rPPS11g192+AOx9Fz4fsPmEYmukFKscYAAAAASUVORK5CYII=",
  "photo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX1mqKXd7OsReHPM4uHL5+Hp9fLO6OPd7+zs9vT4/Pvu9fX7/f30+vnS6uXh8e53sq8zi4e72Nfl8/BElZGZxcNVnpuqz82Iu7nw+PZGWydDAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADQklEQVRYw7WY2ZaiMBBARUFEbWOJEFZFUbvb+f//m7AnoZDAZOqFw3ZP7UlqsfgsX7uVYduWZdvGave1mC+b5fYAghy2y80skuEUv9MsegZBHAfBM8po8cQxpvL2a/ZbGMUJESSJo5C9WO8noFZMKRpdCSrXiCnorBRRO6ZVGFzIoFwCpt5axVjTZqiYjEjMcLY56ndm4e1CRuVyo+CMKLcEyBKiJEkGsPzEYiZGRFluzNRhd22BxmSCxBQsc5h1JZPkSmGL07YQJmSiJCFYuL/oZBajUYy2nGxjbSkS0w3AHzJLYgAp30wHbmSm3MAxJYdlZLZkYrrtBOd//+SnEcl/voUg8IauOSP901FJTj5n6JrrXxC2tZ0qshgtbas+hK6/OdBV0b34zhsz0yu+urc/BeC0PRrCzgGFYo9xpz8K1brbEPatx4L2aco+eqmE8MU+TDnV1k2+0osAc4cA6aNzuivALhSqRdXge9h5GHYulDm6aQc7dy8jMGr3X1VgvlcFMU8x2LUKwYZ3/wdY3qSEi8FYCDZlu4hUYEX4vHeZOCgsKpvHFmIV2LtKmYLmY7Cg7GsHSFRgNeXdpKEMS+DA9kxAiQrst/C9/+s1GSHDCAWTNYxMCZZ6TQBeqM9YI9qxIo8+wVJBtbJuzzgsYsVuwHMYxtpRd/Mo+0nuExz2ZGlrc4Upw8o87Wjp7/394MtJgAWs336A1TmP5zAKs4Q042FN/eC0HixmiTYIK1nej0z7vp+HYUNmViy//ImjueXDiT5rWESklTft4x4MT42OJdDcOtX8gdRAk5ZncTS3KYLa/F7SYuUkslpadalfouWEFHousWra6ci7IMcKHWlBR5nVGegKCdhrQUhz7LMampTO/ebYb9sIq6K50uLSb9v9BQVjsVab3+Wlqr+g9Jc6lIUtfP2lTnkR/ljozSKsvj2QYcj2QOvGRe+WSutmT8c2dP9/NshFQPVt3bUeKvQed4qDWEw0HcT+4YhIsWP/7MMreui3NB6r9R74F6Y1MQofRhF6hySaxzfVYCnSNFhSHXkFSiOvQjl9wzjNY0JugBnIA8xg+gCznPYOj1a/5g19LXnoa80b+jbB5cfRY+H7C7vNIAaCTAYhAAAAAElFTkSuQmCC",
  "light": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAe1BMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d8igX3M4uEReHNElZHL5+Hd7Ovp9fLO6OPd7+zs9vT4/Puqz80zi4f7/f13sq+72Nf0+vnu9fXS6uXh8e5mqKXl8/Dw+PaCFgu2AAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAC7ElEQVRYw7VY2aKiMAxVBBFcSlBK2dzAcf7/CycFl9LbijC5eRJpD1lPm8xmn2W7Xsx93/N8f75Yb2fTZeWEO+jJLnRWk5DmgdzOm/wuRFEIcc8bLv8J5mPxNkvcluVFyXpSFnmGL5abEVALVIrnV2aUa44KBosvodaoVSZOzCongeotvzHW9RGqYANSIJzvDvodLbyd2KCcbhyCAeUcgKZkX0nZADifsNDEnH0tNzTV7q4QeMFGSMHBc+1YVzZKrhxCM1oIWclGSpmBZ/YXt2JdLlY0bkJzPth4jqKz1VJDTFcAf63GxFEU26MAoOWbG8CNTQPDDAlczWENmwrGmn66rT84fxgMg6Aauvxk5CAYGrpU+AuyXm2nSbJXn5MoStTnfZKkvarP4M1vAfSrCDcf9v3NvceDBs4EBC+OhozpYH20nkgsDYxlsHl5TBiW29CML8XTayvgJ+OGuvt9TuLDIU7O3f7a+KETh+5QnRs4rEWTOyqM5FPiSr4xK53D/OH+q9GYI4b1GPXkiEE8Gh1w7UKw0t3fSY07LodIkwPSx742rc/axHWsTH3ptKlqmbR11WlpI6O8JY8QLFSdtq6uXhWQdrql5tWi5bUdWMpSahKnTAOTrjQWKOzwzgTc/LZ6q9EDiyrzeg4uEkZjre7nvjeYrI3YRkRrLHKz//eKRW+wP8dH/pkisMCUvdt4/2WQAiaNN58Hd0xbXy9Mpdjrn2D1zyJ/hdPXwM6xFEk4KiEqYI/f+6RdeNbAPDXNLo+A4bdVzlLBJNd1emspXGCikYKRmkkaANLUIE1a0nIiLXRSCqIlR1LaJj1QSI862kOY9HpAenGhvVKRXvYorqGb37kgy4DSXd1Jmwradkc2YgVVI/YfLSI3tf2Tm1dj0+8RttW0Df/M9T5FYdwognZIQjy+6QZLOdFg6duRl/hq5CWVoxvGEY8JlQGm0AeYYvwAs5322ker22lDX08f+nrThr7P4Krj6KHw/QPHYx/kIm5yYwAAAABJRU5ErkJggg==",
  "smart": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEwAAABMCAMAAADwSaEZAAAAhFBMVEVMaXHH5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d/H5d////8AbmnH5d/d7OtmqKXu9fXL5+Hp9fJ3sq/O6OPd7+zs9vT4/PsReHOIu7lElZEigX3M4uH7/f30+vnS6uVVnpvh8e672Nczi4eqz82ZxcPl8/Dw+PapLLgIAAAAD3RSTlMAiHdmEarMmTPdu0RVIu7mZnyUAAAACXBIWXMAAAPoAAAD6AG1e1JrAAADrElEQVRYw61Y6daqMAx0Q0T9xJSyo+KG4H3/97stOyXQ4iG/FHFOlsk0zWIxbn+H9VLXNU3Xl+vD3+J32632J+jYab/a/YS0NPjf7af/dZwgcJyv/7T5E2M5Fe+4ZX/z/CA0OxYGvsd+2B4nQK2ZU7b/MFF7+MxBY60IdWBeec7dHLS7w9zbqgS70RlUYEosYHD6Rpp3FuH7bkrt/rbBkDi3AniGppKFT4DVGBYL0TeV7c1CHU7XHuzAnGCBDdpmGOthTrKHDXscbQ9eaE600AMNz5c9GYuh2RjaanKMZaRITXcA//C3qawKAALfNga8kReJezufzzeXjDPE2AgJeyKvXc6VXcbQnl26HdDkW+fGrPEitAPdYkEWfl2tq9S3N2xb+gVev7cJh3jx9NMX+xSN5O3uQaNvBiBd5HKs8jNHc0dcc8CoNRo85AVex4oWlNd0rAYeHOuMOcjvPF/1F543c9S1bcVXG1FD2imh1XITzZoNxaG6xDWMOZMoe2b6sCzTjzdlQjpu3iQtahRRetJullUzL8EulwuZUkt5VsS5yjUx6Pa2JZi8A4p6cl07QSjSC7GqsDSOcRdDOLGZCWyREX2LSr9iHvD5hnppw4YJxrPXRYLVelZL0odgQnRgTS7knxLB6l+yFj5FKrBmlP0qqj2Jci8veUH6RPky2upoY2LGE3DlHqVnrLkcprfqYJ8agndqioFpoDoRRLWMJBjvAka0Llhi9S1RB+uESVCWEeUwO2ApCpYqF6BLjSuCdW1TIxqlhkDaHmUJnUDaA3qW4yZtJ6HRx03W6KIEyYRyVIJEcfzVCnHsyTa9lGx1M6oOVsh270B5tWjhKsMVB0rvqPu0SfbpoNEku7iXlAwedb1DOI06aK3GfTXaSwcO4f54UNI1ziU8qx52uiPK8PFgYHCperV0LY4Gzqvu4NIbqcgnSkVBpFERXhrHSfbqnaTNSCUOe+zdqCXVcVXiJjSSw8XYsCeOoa9GYdxSzrjQRbEwPFutMfQ4NCC7Tdqr8TETtZWHfUMHZF7QVoPGtRtWJWduJyphYhNGd+FSkZPAyi45fZMKjPYOPopeKoTrDolEBpCbqK3Nk951h1/EWhVtSGUN38fo0EVMvCJSK4f7JCqX4ZX88hqnCVG6vKKXfm3Ga/W8F/7FRgOYaxUx75Jk5vVNsVjyZ1osqa68HKWVF3duvmXczGvC1gLTEReYzvQFZr7tHV6t/v229NXEpa/229K3Km57HS0r33+dVyJTHrLjzQAAAABJRU5ErkJggg=="
 }
 // Dla produktów spoza listy można pokazać tylko funkcje wpisane w ich specyfikacji.
 const dictionary={
  "Sterowanie przez Wi-Fi": "wifi",
  "Sterowanie przez aplikację Onecta": "app",
  "Oczyszczanie powietrza technologią Flash Streamer": "purify",
  "Automatyczne czyszczenie wymiennika": "wash",
  "Nawiew z efektem Coandy wzdłuż sufitu lub ściany": "wall",
  "Sterowanie przez aplikację hOn": "app",
  "Regulacja nawiewu na podstawie pomiarów czujnika matrycowego": "windSense",
  "Automatyczny ruch żaluzji w pionie i poziomie": "three",
  "Sterowanie przez aplikację MELCloud": "app",
  "Self Clean": "wash",
  "Jonizacja powietrza": "ion",
  "Programator tygodniowy": "week",
  "Czujnik ECO": "presence",
  "Sterowanie przez aplikację Panasonic Comfort Cloud": "app",
  "I Feel": "sense",
  "Sterowanie przez aplikację Toshiba Home AC Control": "app",
  "i-save": "preset",
  "Sterowanie przez aplikację LG ThinQ": "app",
  "Sterowanie przez aplikację SmartThings": "app",
  "Jonizacja plazmowa powietrza": "ion",
  "Tryb Turbo": "speed",
  "WindFree™": "still",
  "Sterylizacja powietrza lampą UV-C": "uv",
  "Osuszanie powietrza": "airDry",
  "Odprowadzanie skroplin wbudowaną pompką": "pump",
  "Regulacja wilgotności podczas chłodzenia i osuszania": "humidity",
  "Oczyszczanie powietrza lampą UV-C i jonizatorem": "uvIon",
  "Sterowanie przez aplikację MELCloud po dodaniu opcjonalnego modułu Wi-Fi": "option",
  "Econo Cool": "saveChill",
  "Wykrywanie obecności i rozkładu temperatury przez czujnik 3D i-see": "map",
  "Niezależne sterowanie dwiema żaluzjami": "twin",
  "Oczyszczanie powietrza z użyciem Plasma Quad Plus": "plasma",
  "Automatyczny powrót do pracy po przerwie w zasilaniu": "resume",
  "Tryb ECO": "eco",
  "Osuszanie wymiennika po zakończeniu chłodzenia": "dryCoil",
  "Czyszczenie wnętrza jednostki z użyciem nanoe™ X": "wash",
  "Sterowanie kierunkiem nawiewu za pomocą żaluzji Aerowings 2.0": "ceiling",
  "Nawiew w czterech kierunkach": "four",
  "Automatyczny ruch żaluzji w pionie": "swing",
  "Oczyszczanie powietrza za pomocą nanoe™ X": "purify",
  "Steri Clean": "hotClean",
  "Nawiew 3D": "three",
  "Heat Boost": "warm",
  "Coanda Plus": "wall",
  "Sterowanie kierunkiem nawiewu za pomocą żaluzji Aerowings": "ceiling",
  "Soft Air": "gentle",
  "Sterylizacja powietrza lampą UV-C Pro": "uv",
  "Automatyczne osuszanie wymiennika po wyłączeniu klimatyzatora": "dryCoil",
  "Oczyszczanie powietrza za pomocą nanoe™ X Mark 3": "purify",
  "Utrzymywanie temperatury +8°C podczas nieobecności": "frost",
  "Regulacja prędkości wentylatora": "motor",
  "Jednoczesny nawiew w dwóch kierunkach": "arms",
  "Pięcioetapowe czyszczenie wymiennika": "five",
  "Dwustrefowy czujnik ruchu": "move",
  "Hi Power": "speed",
  "Podtrzymanie temperatury podczas nieobecności": "away",
  "Programowanie czasu wyłączenia": "off",
  "Sterowanie przez aplikację Toshiba Home AC Control z opcjonalnym modułem Wi-Fi": "option",
  "Freeze Wash": "freeze",
  "Tryb nocny": "sleep",
  "Smart Sensing": "move",
  "HADA Care": "ceiling",
  "Oczyszczanie powietrza za pomocą nanoe™ X Mark 2": "purify",
  "AI Air": "windSense",
  "Freeze Cleaning": "freeze",
  "Tryb Powerful": "speed",
  "Motion Wind": "motion",
  "AI Auto Comfort": "smart",
  "Aktywna kontrola zużycia energii": "limit",
  "Programowanie pracy w trybie nocnym": "sleep",
  "Szybkie chłodzenie w trybie Turbo Cooling": "fast",
  "Tryb komfortowy": "comfort",
  "Sterowanie głosowe (Amazon Alexa i Asystent Google)": "voice",
  "Regulacja sprężu wentylatora": "balance",
  "Auto Clean": "wash",
  "Programowanie pracy na 24 godziny": "daily",
  "Tryb nocny Sleep": "sleep",
  "Pięcioetapowe czyszczenie parownika": "five",
  "Automatyczna regulacja jasności wyświetlacza": "light",
  "Sterowanie przez aplikację EWPE Smart": "app",
  "Tryb snu": "sleep",
  "Nawiew ciepłego powietrza przy podłodze": "floor",
  "Heat Plus": "radiant",
  "Sterowanie przez Wi-Fi z opcjonalnym modułem": "option",
  "Bi-Flow": "updown",
  "Ogrzewanie przy podłodze": "floor",
  "Regulacja sprężu wentylatora (ESP)": "balance",
  "Regulacja prędkości nawiewu": "motor",
  "Nawiew z górnej i dolnej części jednostki": "updown",
  "Dobowy programator pracy": "daily",
  "Self Purify": "purify",
  "Niezależna regulacja położenia żaluzji": "splitVane",
  "Comfort Air": "comfort",
  "Sterowanie z panelu przewodowego": "panel",
  "AI Comfort": "smart",
  "Przełączenie na nawiew WindFree™ po wykryciu braku ruchu": "still",
  "Automatyczny wybór chłodzenia lub ogrzewania": "auto",
  "Programowanie pracy na cały tydzień ze sterownika przewodowego": "week",
  "Niezależna regulacja położenia poszczególnych żaluzji": "splitVane",
  "Sterowanie ze ściennego panelu lub pilota": "panel",
  "Pomiar temperatury za pomocą czujnika w pilocie": "sense",
  "Automatyczny ruch żaluzji poziomej": "swing",
  "G-AI": "smart",
  "Filtracja powietrza przez filtr PM2,5": "pm",
  "Sterowanie nawiewem za pomocą żaluzji 3D": "three",
  "Regulacja prędkości wentylatora w siedmiu stopniach": "seven",
  "Wyświetlanie własnych zdjęć na ekranie jednostki": "photo",
  "AI Auto Cooling": "boostAuto",
  "Jet Cool": "fast",
  "Gorący start": "start",
  "Niezależne sterowanie żaluzjami": "splitVane",
  "Programowanie czasu włączenia i wyłączenia": "timer",
  "Nawiew obwodowy 360°": "round",
  "Niezależne sterowanie żaluzjami z poziomu sterownika przewodowego": "splitVane",
  "Trzystopniowa regulacja prędkości wentylatora": "speeds",
  "Ururu": "humidify",
  "Sarara": "dryTemp",
  "Doprowadzanie świeżego powietrza z zewnątrz": "vent",
  "Automatyczne czyszczenie filtra": "autoFilter",
  "Wykrywanie obecności przez czujnik 3D i-see": "presence",
  "Automatyczna regulacja kierunku nawiewu": "direct",
  "Sterylizacja powietrza lampą UV-C Plus": "uv",
  "Inteligentny czujnik termiczny": "map",
  "Filtr Ultra Pure": "filter",
  "Filtr Tri-Care": "triple",
  "Szybkie chłodzenie": "fast",
  "Tryb cichy": "quiet",
  "Zapamiętywanie ustawień PRESET": "preset",
  "Sterowanie głosowe Bixby": "voice",
  "Tytanowo-apatytowy filtr eliminujący zapachy": "smell",
  "Automatyczny dobór prędkości nawiewu": "autoFan",
  "Tryb AI ECO": "smartEco",
  "Auto Clean+": "wash"
 }
 const index=new Map()
 const norm=v=>String(v||'').trim().toUpperCase()
 const key=(brand,series,kind,code)=>[norm(brand),norm(series),kind,norm(code)].join('|')
 for(const [brand,series,kind,codes,items] of models){
  const names=items.split(' ')
  for(const code of codes.split(' '))index.set(key(brand,series,kind,code),names)
 }
 function modelFunctions(p,kind){
  const code=norm(p.kod||p.specs?.catalog_number).split(/\s+/)[0]
  return index.get(key(p.marka,p.seria,kind,code))
 }
 function recorded(p){
  return Array.isArray(p.specs?.features)?p.specs.features.filter(f=>typeof f==='string'&&f.trim()).map(f=>f.trim()):[]
 }
 function badges(p,kind=p.out?'out':p.out===false?'in':'split'){
  if(kind==='out'||p.out)return []
  const details=new Map(recorded(p).map(f=>[dictionary[f.split(' – ')[0]],f]))
  const list=modelFunctions(p,kind)||details.keys()
  const result=[],used=new Set()
  for(const name of list){
   if(!Object.hasOwn(descriptions,name))continue
   const [id,title]=descriptions[name]
   if(used.has(id))continue
   used.add(id)
   const lines=title.split('|')
   result.push({id,label:lines.join(' '),lines,src:icons[id],detail:details.get(name)||''})
   if(result.length===6)break
  }
  return result
 }
 function features(p,kind=p.out?'out':p.out===false?'in':'split'){
  if(kind==='out'||p.out)return []
  return modelFunctions(p,kind)?badges(p,kind).map(b=>b.label):recorded(p)
 }
 const eligible=(s,t)=>!!(s.type==='Split'&&t.card||s.type==='Multisplit'&&t.multi)
 const amount=t=>Number(t.qty)>0?Number(t.qty):1
 function name(s,items){
  if(s.type!=='Multisplit')return s.type
  const count=out=>items.filter(t=>t.multi&&!!t.multi.out===out).reduce((n,t)=>n+amount(t),0)
  return s.type+(count(true)&&count(false)?' '+count(false)+'×'+count(true):'')
 }
 function groups(items){
  const indoor=new Map(),res=[]
  for(const t of items){
   const p=t.multi,room=String(p?.room||'').trim()
   let group
   if(p&&!p.out&&p.kod){
    const key=JSON.stringify([p.marka,p.kod,p.seria,p.color,p.finish,p.moc_kw,p.heat,p.dim,p.noise,p.soundPower,p.specs,p.panel,t.url,t.photo,p.pic])
    group=indoor.get(key)
    if(!group){group={t,rooms:[],qty:0};indoor.set(key,group)}
   }else{group={t,rooms:[],qty:0};res.push(group)}
   group.qty+=amount(t)
   if(room)group.rooms.push((amount(t)>1?amount(t)+' × ':'')+room)
  }
  return res.concat([...indoor.values()])
 }
 // Dane z oferty mają pierwszeństwo. Tylko rozpoznane warunki katalogowe
 // skracamy do lat i liczby przeglądów. Własne zapisy pozostają dosłowne.
 function supportInfo(t,values,warn){
  const p=t.card||t.multi,brand=p.marka
  const [period,visits]=values.map(v=>String(v??'').trim())
  const years={'12 miesięcy':'1 rok','24 miesiące':'2 lata','36 miesięcy':'3 lata','48 miesięcy':'4 lata','60 miesięcy':'5 lat','84 miesiące':'7 lat'}
  const services={
   'Jeden płatny przegląd rocznie':'1 płatny przegląd rocznie',
   'Dwa płatne przeglądy rocznie':'2 płatne przeglądy rocznie',
   'Minimum 2 płatne przeglądy rocznie przez APS Haier':'Min. 2 płatne przeglądy rocznie w autoryzowanym serwisie Haier'
  }
  let warranty=Object.hasOwn(years,period)?years[period]:period
  let service=Object.hasOwn(services,visits)?services[visits]:visits
  let note='',href='',manufacturer=false
  const extension=period==='36 miesięcy, bezpłatne przedłużenie do 60 miesięcy'
  if(brand==='Daikin'&&extension){
   href='https://www.daikin.pl/pl_pl/klienci/services/warranty.html'
   warranty='3 lata lub 5 lat po przedłużeniu'
   note='Przedłużenie do 5 lat wymaga uruchomienia przez Salon Partnerski Daikin i rejestracji w Stand By Me.'
  }else if(brand==='Gree'&&period==='84 miesiące'){
   href='https://gree.pl/gwarancja-i-serwis/'
   warranty='5 lat lub 7 lat po przedłużeniu'
   note='Aby przedłużyć ochronę, autoryzowany instalator rejestruje e-gwarancję w ciągu 14 dni od uruchomienia.'
  }else if(brand==='Samsung'&&period==='60 miesięcy'){
   warranty='Do 5 lat z rozszerzeniem'
   warn('Samsung – w ofercie wpisano 5 lat. Przed wysyłką potwierdź rozszerzenie gwarancji na całe urządzenie.')
  }else if(brand==='Viessmann'&&extension&&
    (/^Vitoclima (?:230|300)-S\b/i.test(p.seria||'')||/^O(?:2F3050|4F3080|4F3100|5F3120)M3$/.test(p.kod))){
   manufacturer=true
   href='https://www.viessmann.pl/pl/uslugi/warunki-gwarancji.html'
   warranty='5 lat od uruchomienia'
   const previous=visits==='Jeden płatny przegląd rocznie'
   if(previous)service='Min. 2 płatne przeglądy rocznie, co 6 miesięcy'
   note='Ochrona trwa maksymalnie 63 miesiące od zakupu. Uruchomienie i przeglądy przez serwis z uprawnieniami Viessmann.'
   warn(previous
    ?'Vitoclima – w zapisanej wersji oferty widnieje 1 przegląd rocznie. Utwórz nową wersję i sprawdź okres gwarancji przed wysyłką.'
    :'Vitoclima – okres gwarancji w ofercie różni się od warunków producenta. Sprawdź go przed wysyłką.')
  }
  if(!warranty||!service)warn('Brak pełnych warunków gwarancji i serwisu dla '+(p.kod||brand||'klimatyzatora')+'. Sprawdź ofertę przed wysyłką.')
  return {warranty:warranty||'Według karty gwarancyjnej',service:service||'Według karty gwarancyjnej',href,note,manufacturer}
 }
 function render(items,s,{esc,table,block,row,cell,media,picture,terms,warn=()=>{}}){
  const fine='font-size:12px;line-height:17px;color:#496477;',bold='font-size:16px;line-height:22px;color:#103450;'
  const html=(x)=>esc(String(x??''))
  const unit=(v,u)=>v?html(String(v).replace(/(dB(\(A\))?|kW|mm)$/i,'').trim().replace(/(\d)\.(\d)/g,'$1,$2'))+'&nbsp;'+u:''
  const dims=v=>v&&/^\s*\d+(?:[.,]\d+)?(?:\s*[x×X]\s*\d+(?:[.,]\d+)?(?:\s*\(\d+\))?){2}\s*(?:mm)?\s*$/.test(v)?unit(v.replace(/\s*[x×X]\s*/g,' × '),'mm'):''
  function grade(value){
   if(!/^(?:A\+{0,3}|[B-G])$/.test(value))return ''
   return ' <b style="padding:2px 5px;border-radius:4px;background-color:#08784f;color:#fff;font-size:12px;white-space:nowrap">'+html(value)+'</b>'
  }
  function strip(p,kind){
   const iconsForModel=badges(p,kind)
   if(!iconsForModel.length)return ''
   function part(values){
    const tile=({lines,src})=>{
     const icon=picture(src,38,'').replace('background-color:#fff','margin:0 auto;background-color:#eff8f7')
     return cell(icon+'<div style="padding-top:6px"><b>'+lines.map(html).join(' <br>')+'</b></div>',
       'padding:11px 3px;font-size:12px;line-height:16px;color:#20465b;word-break:normal','width="'+(100/values.length).toFixed(2)+'%"','center','top')
    }
    return table(row(...values.map(tile)))
   }
   const count=iconsForModel.length,n=Math.ceil(count/2)
   const half=arr=>cell(part(arr),'','width="'+Math.round(100*arr.length/count)+'%" class="mc-info mc-features"','left','top')
   const body=count<=3?part(iconsForModel):table(row(half(iconsForModel.slice(0,n)),half(iconsForModel.slice(n))))
   return block(body,'background-color:#eff8f7','bgcolor="#eff8f7"')
  }
  function equipment(rows){
   const hasDim=rows.some(r=>dims(r[2])),hasModel=rows.some(r=>r[1])
   if(!hasDim&&!hasModel)return ''
   const line=([kind,model,dim],head)=>row(
    cell(head?'Jednostka':'<b>'+html(kind)+'</b>',fine+'padding:2px 4px 2px 0','width="29%"'),
    hasModel?cell(head?'Model':html(model),fine+'padding:2px 4px;overflow-wrap:anywhere;word-break:break-word','width="34%"'):'',
    hasDim?cell(head?'Wymiary (szer. × wys. × gł.)':dims(dim),fine+'padding:2px 0','width="37%"','right'):'')
   return block(table(line([],true)+rows.map(r=>line(r,false)).join('')),'padding:8px 12px 4px')
  }
  function support(t){
   const values=terms(t)
   if(!values)return ''
   const {warranty,service,href,note,manufacturer}=supportInfo(t,values,warn)
   const label=manufacturer?'Gwarancja producenta':t.multi?'Gwarancja na system':'Gwarancja na urządzenie'
   const title=href?'<a style="color:#006e69;text-decoration:underline" href="'+html(href)+'">'+label+'</a>':label
   const field=(name,value)=>cell('<span style="font-size:12px;line-height:16px;color:#006e69">'+name+'</span><br><b>'+html(value)+'</b>',
    'padding:8px 10px 8px 12px;font-size:13px;line-height:18px;color:#103450;overflow-wrap:anywhere;word-break:normal','width="50%"','left','top')
   const extra=note?block(html(note),fine+'padding:0 12px 8px','colspan="2"'):''
   return block(table(row(field(title,warranty),field('Wymagany serwis',service))+extra),
    'background-color:#f1f6fa','bgcolor="#f1f6fa" class="mc-support"')
  }
  function card({t,rooms,qty}){
   const p=t.card||t.multi,a=p.specs||{},split=!!t.card,out=!split&&p.out,inside=!split&&!out
   const code=String(p.kod||a.catalog_number||t.code||'').trim(),pair=code.split(/\s+\+\s+|\s+-\s+|\/(?=GWH)/i)
   const brand=p.marka==='Mitsubishi'?'Mitsubishi Electric':p.marka
   const title=String([brand,p.seria].filter(Boolean).join(' ')||t.name||code)
   const finish=p.color&&!title.toLowerCase().includes(String(p.color).toLowerCase())?p.color:''
   const {img,links,href}=media(t,s,p,code,title,out?118:190)
   const country=origin(p)
   const meta=[finish,country&&'Kraj marki · '+country].filter(Boolean).map(html)
   const label=out?'Agregat zewnętrzny':inside?(qty>1?'Jednostki wewnętrzne':'Jednostka wewnętrzna'):''
   const heading=label?'<b style="color:#006e69;font-size:13px">'+label+(rooms.length?' · '+rooms.map(html).join(', '):'')+'</b><br>':''
   const primary='<b style="font-size:20px;line-height:25px;color:#103450">'+(qty>1?html(qty)+' × ':'')+html(title)+'</b>'
   const more=links.map(x=>x.replace('Szczegóły produktu','Strona producenta ↗').replace('Karta katalogowa PDF','Karta PDF')).join(' &nbsp;·&nbsp; ')
   const header=block(heading+primary+(out&&code?' &nbsp;<b>'+html(code)+'</b>':'')+'<br>'+[meta.join(' · '),more].filter(Boolean).join(' &nbsp;·&nbsp; '),fine)
   const metrics=[]
   function metric(label,value){
    if(value)metrics.push(cell(html(label)+'<br><b style="'+bold+'">'+value+'</b>',fine+'padding:7px 3px 0 0','','left','top'))
   }
   metric('Chłodzenie',unit(p.moc_kw,'kW')+(inside?'':grade(a.class_cool)))
   metric('Grzanie',unit(p.heat,'kW')+(inside?'':grade(a.class_heat)))
   const noise=split?a.noise_in:p.noise,sound=split?a.sound_in:p.soundPower
   if(noise){
    const levels=String(noise).match(/\d+(?:[.,]\d+)?/g)?.map(v=>Number(v.replace(',','.')))||[]
    const range=!out&&levels.length>1
    metric(range?'Min. ciśnienie akust.':'Ciśnienie akust.',unit(range?Math.min(...levels):noise,'dB(A)'))
   }
   else if(sound)metric('Moc akustyczna',unit(sound,'dB(A)'))
   const facts=metrics.length?block(table(row(...metrics))):''
   const group=out?[dims(p.dim)&&'Szer. × wys. × gł. '+dims(p.dim),+p.ports>0&&'Przyłącza · '+html(p.ports)].filter(Boolean).join(' &nbsp;·&nbsp; '):''
   const note=out&&(grade(a.class_cool)||grade(a.class_heat))?'Klasy dla zestawu referencyjnego. Mogą się różnić zależnie od doboru jednostek.':''
   const data=header+facts+(group?block(group,fine+'padding-top:6px'):'')+(note?block(note,fine):'')
   const photo=img?(href?'<a href="'+html(href)+'">'+img+'</a>':img)+(a.foto_przyblizone?'<span style="'+fine+'">Zdjęcie poglądowe</span>':''):''
   const width=out?22:31
   const intro=block(table(row(photo?cell(photo,'padding-right:10px','class="mc-unit" width="'+width+'%"','center'):'',
    cell(table(data),'','class="mc-info" width="'+(photo?100-width:100)+'%"'))),'padding:13px 12px 11px')
   if(out)return intro
   const innerCode=a.iu_code||a.iu_kod||(pair.length===2?pair[0]:''),outerCode=a.ou_code||a.ou_kod||(pair.length===2?pair[1]:'')
   const rows=split?[[s.label||'Wewnętrzna',innerCode, a.dim_in],['Agregat zewnętrzny',outerCode,a.dim_out]]:[['Wewnętrzna',code,p.dim]]
   if(split&&!innerCode&&!outerCode&&code){
    if(p.marka==='Viessmann'&&a.catalog_number&&a.catalog_number!==code)rows[0][1]=a.catalog_number
    rows.unshift(['Kod zestawu',code,''])
   }
   return intro+strip(p,split?'split':out?'out':'in')+equipment(rows)+(split?support(t):'')
  }
  const cards=groups(items)
  const multi=items.find(t=>t.multi?.out)||items.find(t=>t.multi)
  return cards.map(card).join('')+(multi?support(multi):'')
 }
 // Zmieniamy wyłącznie kopię zdjęcia osadzaną w tej wiadomości.
 async function thumbnail(src){
  try{
   const img=new Image()
   img.src=src
   await img.decode()
   const canvas=document.createElement('canvas'),scale=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight))
   const w=canvas.width=Math.max(1,Math.round(img.naturalWidth*scale)),h=canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#fff'
   ctx.fillRect(0,0,w,h)
   ctx.drawImage(img,0,0,w,h)
   const {data}=ctx.getImageData(0,0,w,h)
   let left=w,top=h,right=0,bottom=0
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(w*y+x)
    if(data[i]>=248&&data[i+1]>=248&&data[i+2]>=248)continue
    left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y)
   }
   if(right-left<w*.28||bottom-top<h*.14)return src
   const pad=Math.ceil(Math.max(w,h)*.014)
   left=Math.max(0,left-pad);top=Math.max(0,top-pad)
   const cw=Math.min(w,right+1+pad)-left,ch=Math.min(h,bottom+1+pad)-top
   if(cw*ch>w*h*.9&&scale===1&&!src.startsWith('data:image/webp'))return src
   const copy=document.createElement('canvas')
   copy.width=cw;copy.height=ch
   copy.getContext('2d').drawImage(canvas,left,top,cw,ch,0,0,cw,ch)
   return copy.toDataURL('image/jpeg',.92)
  }catch{return src}
 }
 return {origin,features,badges,eligible,name,render,thumbnail}
})()
