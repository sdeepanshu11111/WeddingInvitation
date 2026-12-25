#!/usr/bin/env node
/**
 * Draws the sample "photos" every design shows before the couple adds their own: public/sample/<name>.webp (900x1125).
 * Illustrated portraits, so there is nothing to license and nobody's face is used. One per tradition, because a tilak
 * and a safa are wrong on a nikah or a church invitation: lib/demo.ts picks by the design's communities.
 * Two poses of each: <name>.webp is the portrait, <name>-2.webp the same two from behind, in the same clothes, so a page or
 * an album with a second photo never shows a couple of another tradition (2026-12-25).
 *   node scripts/sample-photos.mjs [outDir] [--only=red,red-2]
 */
import {writeFileSync,mkdirSync} from "node:fs";
import pp from "puppeteer";
const r=(i,k)=>{const x=Math.sin(i*127.1+k*311.7+7)*43758.5453;return x-Math.floor(x)};const f=n=>n.toFixed(1);
// three looks: [sky, glow, coat, coat shade, safa, safa shade, stole, lehenga/dupatta, dupatta shade, choli, flowers]
const L=[
 {bg:["#7A2E3A","#D9805A","#FFD9A0"],coat:["#FFF6E2","#E6D0A8","#C2A272"],safa:["#C9304A","#96203A","#E8586C"],stole:"#B32A44",veil:["#D43A52","#A82440","#F0808C"],choli:["#B4233F","#7C1430"],fl:["#FF9F2E","#FFC94A","#F2F0E4","#F0688A"],leaf:"#3E6B4A"},
 {plain:1,bg:["#2E4A52","#7FA39A","#F7E6C4"],coat:["#F7E1DC","#DDB5AE","#B98982"],safa:["#E79AA0","#BF6A76","#F7C2C2"],stole:"#D98A92",veil:["#F4C6C2","#DB9A9C","#FFE6E0"],choli:["#E0A3A2","#B26E74"],fl:["#FFF6EE","#F7BFC0","#FFD9C4","#EE8E9C"],leaf:"#5B8468"},
 {bg:["#8A4A12","#EFA63A","#FFF0B8"],coat:["#FFF7DC","#EBD28C","#C9A24A"],safa:["#F2A21E","#C2740E","#FFC95A"],stole:"#E0691E",veil:["#FFC933","#E59A17","#FFE68A"],choli:["#E77A1C","#AF4B0E"],fl:["#FFB52E","#FF8A1E","#FFF3C2","#F25C3A"],leaf:"#5E7F35"},
 {plain:1,bg:["#0E3B33","#6FA58C","#F6EBC6"],coat:["#FFF9EA","#E9DDBF","#C4B48E"],safa:["#F4E8CC","#CDB98C","#FFF7E3"],stole:"#14654F",veil:["#F3D9C6","#D8AE98","#FFF1E4"],choli:["#C9788A","#96495E"],fl:["#FFFDF4","#F8EFE0","#FFFFFF","#F0B9BE"],leaf:"#2F6B52"},
 {plain:1,south:1,marks:1,bg:["#7A3A14","#E3A04C","#FFF0C2"],coat:["#FFFDF6","#EDE4CF","#CBBE9E"],safa:["#000","#000","#000"],stole:"#D9A02E",veil:["#A8243C","#7C142A","#C94A5C"],choli:["#A8243C","#6E1024"],fl:["#FFFDF4","#FFF6E0","#FFFFFF","#E8455A"],leaf:"#3F7A44"},
 {plain:1,suit:1,bg:["#5E7484","#B9C9CB","#FFF8EC"],coat:["#2C3A52","#222E44","#18202F"],safa:["#000","#000","#000"],stole:"#222E44",veil:["#FFFFFF","#E6E4E2","#FFFFFF"],choli:["#FFFDF9","#DDD6D0"],fl:["#FFFFFF","#FBE3E1","#FFF8F0","#F3C4C6"],leaf:"#7C9A84"},
 {plain:1,bg:["#5A1E3A","#D98A5A","#FFE3AE"],coat:["#FFF6E2","#E6D0A8","#C2A272"],safa:["#C2255C","#8A1540","#E45A88"],stole:"#A81E4E",veil:["#C8326A","#94184A","#EB7FA4"],choli:["#A81E4E","#6E1034"],fl:["#FFB52E","#FF8A1E","#FFF3C2","#F0688A"],leaf:"#3E6B4A"},
];
const NAMES=["red","blush","haldi","nikah","south","church","sikh"];
const flower=(x,y,s,c,k)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)}) rotate(${k*37%90})">${[1,.72,.44].map((q,j)=>Array.from({length:9-j*2},(_,i)=>{const a=i/(9-j*2)*6.283+j*.4;return `<circle cx="${f(Math.cos(a)*q*.62*10)}" cy="${f(Math.sin(a)*q*.62*10)}" r="${f(q*5)}" fill="${c}"/>`}).join("")+`<circle r="${f(q*7.5)}" fill="#000" opacity="0.07"/>`).join("")}<circle r="2.4" fill="#fff" opacity=".35"/></g>`;
const art=(p)=>{const g="#E9B84E",g2="#B98022",skinG="#C68458",skinGs="#A5653F",skinB="#DDA077",skinBs="#BE7D57",hair="#24120F";
const garland=(x1,y1,x2,y2,dip,n,s,o=0)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);const x=x1+(x2-x1)*t,y=y1+(y2-y1)*t+Math.sin(t*Math.PI)*dip;return flower(x,y,s,p.fl[(i+o)%3===0?2:(i+o)%3===1?0:1],i)}).join("");
return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500"><defs>
<radialGradient id="bg" cx=".5" cy=".36" r=".85"><stop offset="0" stop-color="${p.bg[2]}"/><stop offset=".45" stop-color="${p.bg[1]}"/><stop offset="1" stop-color="${p.bg[0]}"/></radialGradient>
<linearGradient id="coat" x1="0" x2="1"><stop offset="0" stop-color="${p.coat[1]}"/><stop offset=".45" stop-color="${p.coat[0]}"/><stop offset="1" stop-color="${p.coat[2]}"/></linearGradient>
<linearGradient id="safa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.safa[2]}"/><stop offset=".5" stop-color="${p.safa[0]}"/><stop offset="1" stop-color="${p.safa[1]}"/></linearGradient>
<linearGradient id="veil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.veil[2]}"/><stop offset=".45" stop-color="${p.veil[0]}"/><stop offset="1" stop-color="${p.veil[1]}"/></linearGradient>
<linearGradient id="choli" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.choli[0]}"/><stop offset="1" stop-color="${p.choli[1]}"/></linearGradient>
<linearGradient id="fg" x1="0" x2="1"><stop offset="0" stop-color="${skinG}"/><stop offset=".6" stop-color="${skinG}"/><stop offset="1" stop-color="${skinGs}"/></linearGradient>
<linearGradient id="fb" x1="0" x2="1"><stop offset="0" stop-color="${skinBs}"/><stop offset=".4" stop-color="${skinB}"/><stop offset="1" stop-color="${skinB}"/></linearGradient>
<filter id="b1"><feGaussianBlur stdDeviation="16"/></filter><filter id="b2"><feGaussianBlur stdDeviation="7"/></filter></defs>
<rect width="1200" height="1500" fill="url(#bg)"/>
<g filter="url(#b1)">${Array.from({length:34},(_,i)=>`<circle cx="${f(r(i,1)*1200)}" cy="${f(r(i,2)*1050)}" r="${f(16+r(i,3)*52)}" fill="${i%3?p.bg[2]:"#fff"}" opacity="${f(.12+r(i,4)*.4)}"/>`).join("")}</g>
<g filter="url(#b2)">${Array.from({length:46},(_,i)=>{const s=i%2,x=s?1200-r(i,5)*230*(1-(i/46)*.4):r(i,5)*230*(1-(i/46)*.4);return `<circle cx="${f(x)}" cy="${f(i/46*1500)}" r="${f(28+r(i,6)*34)}" fill="${i%4===0?p.leaf:p.fl[i%4]}" opacity=".92"/>`}).join("")}${Array.from({length:30},(_,i)=>`<circle cx="${f(i/29*1200)}" cy="${f(20+Math.pow(Math.abs(i/29-.5)*2,2)*110+r(i,8)*34)}" r="${f(26+r(i,7)*28)}" fill="${i%5===0?p.leaf:p.fl[i%4]}" opacity=".95"/>`).join("")}</g>
<!-- bride's dupatta behind -->
<path opacity="${p.south?0:1}" d="M770 372C880 366 952 450 962 580C972 720 1060 860 1120 1060C1160 1200 1170 1350 1172 1500H640C660 1200 640 900 640 700C630 480 670 380 770 372Z" fill="url(#veil)"/>
<!-- groom body -->
<path d="M330 770C230 800 120 850 84 980C52 1100 40 1300 36 1500H690C700 1300 700 1080 676 960C660 860 600 800 520 770Z" fill="url(#coat)"/>
<path d="M426 860V1500" stroke="${p.coat[2]}" stroke-width="5"/><g fill="${p.suit?"#10182A":g}" stroke="${p.suit?"#10182A":g2}" stroke-width="2">${(p.suit?[1220,1330]:[900,1010,1120,1230,1340,1450]).map(y=>`<circle cx="426" cy="${y}" r="12"/>`).join("")}</g>
<g fill="${g}" opacity="${p.suit||p.south?0:.5}">${Array.from({length:42},(_,i)=>{const row=Math.floor(i/6),c=i%6;return `<path transform="translate(${130+c*100+(row%2)*50} ${920+row*88}) scale(1.5)" d="M0-10Q6 0 0 10Q-6 0 0-10ZM-9 2Q-3-2 0 6Q-7 8-9 2ZM9 2Q3-2 0 6Q7 8 9 2Z"/>`}).join("")}</g>
<path d="M150 842C200 960 190 1240 176 1500H20C24 1260 36 1060 84 940C100 896 124 862 150 842Z" fill="${p.stole}"/><path d="M150 842C200 960 190 1240 176 1500" fill="none" stroke="${p.suit?p.stole:g}" stroke-width="13"/>
<!-- groom neck, collar, face -->
<path d="M360 660H492V790Q426 850 360 790Z" fill="${skinGs}"/><path d="M344 762Q426 842 508 762L520 806Q426 900 332 806Z" fill="${p.coat[0]}" stroke="${p.suit?"#fff":g}" stroke-width="6"/>
<path d="M310 500C306 610 340 730 428 742C516 730 548 610 542 500C540 400 500 370 426 368C352 370 312 400 310 500Z" fill="url(#fg)"/>
<path d="M310 520C310 640 344 742 428 746C512 742 546 640 544 520C538 600 520 640 494 656C470 640 450 640 428 648C406 640 386 640 362 656C336 640 318 600 310 520Z" fill="${hair}" opacity=".88"/>
<path d="M392 672Q430 700 470 670Q430 690 392 672Z" fill="#A8483F"/><path d="M394 671Q430 688 468 669" stroke="#7B2F2B" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M432 540Q444 590 440 612Q428 622 414 614" fill="none" stroke="${skinGs}" stroke-width="6" stroke-linecap="round"/>
<g fill="none" stroke="${hair}" stroke-linecap="round"><path d="M342 548Q368 566 396 548M462 548Q490 566 516 546" stroke-width="7"/><path d="M338 508Q366 490 398 506M460 506Q490 490 520 506" stroke-width="11"/></g>
${p.plain&&!p.marks?"":`<path d="M426 470L434 506L426 516L418 506Z" fill="#C42A3C"/>`}
<!-- safa -->${p.south||p.suit?`<path d="M300 540C276 400 330 322 432 318C540 318 580 400 554 540C550 500 540 470 520 440C480 446 400 446 356 420C330 450 312 490 300 540Z" fill="${hair}"/><path d="M330 400C380 350 470 340 530 390" stroke="#4A2A22" stroke-width="6" fill="none" opacity=".6"/>`:`
<path d="M286 494C262 372 320 276 430 270C544 268 596 372 566 494C520 440 480 424 426 424C372 424 330 440 286 494Z" fill="url(#safa)"/>
<g fill="none" stroke="${p.safa[1]}" stroke-width="7" opacity=".55"><path d="M292 452C340 340 440 300 548 350M286 482C340 380 470 340 566 420M330 330C380 296 440 288 500 300M372 428C430 380 510 380 562 460"/></g>
<path d="M286 494C330 440 372 424 426 424C480 424 520 440 566 494L570 470C520 410 480 398 426 398C372 398 330 410 282 470Z" fill="${g}"/>
${p.plain?"":`<g transform="translate(436 366)"><path d="M-4 0C-40-70-22-142 30-168C20-120 46-80 14 0Z" fill="#FFF6DF"/><path d="M2 0C-10-56 0-112 30-150" stroke="${g}" stroke-width="5" fill="none"/><circle r="29" fill="${g}" stroke="${g2}" stroke-width="4"/><circle r="15" fill="#B3223B"/><circle cx="-5" cy="-5" r="4" fill="#fff" opacity=".7"/>${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${f(Math.cos(i*.785)*36)}" cy="${f(Math.sin(i*.785)*36)}" r="6" fill="#FFF8E8"/>`).join("")}</g>`}`}
<!-- pearls on the groom -->
${p.suit?`<path d="M340 790L426 980L512 790L470 770L426 850L382 770Z" fill="#fff"/><path d="M340 786L300 860L410 1160L426 1010Z M512 786L552 860L442 1160L426 1010Z" fill="${p.coat[2]}"/><path d="M426 852L384 826V884Z M426 852L468 826V884Z" fill="#18202F"/><circle cx="426" cy="854" r="10" fill="#0E141F"/>`:p.south?"":`<path d="M352 800Q426 1010 500 800M340 806Q426 1080 512 806" fill="none" stroke="#FFFDF4" stroke-width="13" stroke-dasharray="1 15" stroke-linecap="round"/>`}
<!-- bride body -->
<path d="M690 850C600 880 560 960 556 1080C552 1230 560 1380 566 1500H1060C1064 1330 1050 1120 1010 980C980 900 930 870 850 850Z" fill="url(#choli)"/>
<path d="M702 700H838V850Q770 930 696 850Z" fill="${skinBs}"/>
<path d="M660 862Q690 846 706 830Q770 900 836 830Q860 850 890 866Q850 990 776 992Q696 990 660 862Z" fill="${skinB}"/>
<!-- bride hair and face -->
<path d="M632 610C622 470 680 398 768 398C860 398 912 476 900 610C894 680 870 724 826 756H710C664 724 638 680 632 610Z" fill="${hair}"/>
<path d="M654 560C650 690 690 776 766 786C842 776 884 690 880 560C872 500 840 470 768 446C700 470 662 500 654 560Z" fill="url(#fb)"/>
<path d="M768 440C700 462 664 506 652 584C640 500 676 424 768 418C860 424 896 500 884 584C872 506 836 462 768 440Z" fill="${hair}"/>
<g fill="none" stroke="${hair}" stroke-linecap="round"><path d="M684 606Q710 628 740 606M796 606Q824 628 850 606" stroke-width="8"/><path d="M684 606L674 600M688 614L680 612M850 606L860 600M846 614L854 612" stroke-width="5"/><path d="M682 562Q710 544 742 558M794 558Q824 544 852 562" stroke-width="7"/></g>
<path d="M766 604Q756 648 758 664Q768 676 782 666" fill="none" stroke="${skinBs}" stroke-width="5" stroke-linecap="round"/>
<path d="M728 708Q748 706 767 713Q786 706 808 708Q768 752 728 708Z" fill="#C2344A"/><path d="M724 705Q768 735 812 705" stroke="#8E1F33" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<ellipse cx="694" cy="668" rx="26" ry="16" fill="#E8706A" opacity=".22"/><ellipse cx="844" cy="668" rx="26" ry="16" fill="#E8706A" opacity=".22"/>
${p.plain&&!p.marks?"":`<circle cx="768" cy="552" r="9" fill="#C42A3C"/>`}
<!-- tikka, nath, earrings, necklaces -->
${p.suit?`<path d="M694 866Q768 930 844 866" fill="none" stroke="#FFFDF8" stroke-width="11" stroke-dasharray="1 13" stroke-linecap="round"/><circle cx="658" cy="686" r="9" fill="#FFFDF8"/><circle cx="878" cy="686" r="9" fill="#FFFDF8"/>`:`<path d="M768 420V494" stroke="${g}" stroke-width="7" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="768" cy="506" r="17" fill="${g}" stroke="${g2}" stroke-width="3"/><circle cx="768" cy="506" r="7" fill="#B3223B"/><circle cx="768" cy="529" r="5" fill="#FFF8E8"/>
<path d="M768 452Q700 474 664 552M768 452Q836 474 872 552" stroke="${g}" stroke-width="6" stroke-dasharray="1 10" stroke-linecap="round" fill="none"/>
<circle cx="737" cy="680" r="21" fill="none" stroke="${g}" stroke-width="4.5"/><circle cx="730" cy="700" r="5" fill="#FFF8E8"/><path d="M718 672Q690 660 664 640" stroke="${g}" stroke-width="3" fill="none"/>
${[656,880].map(x=>`<circle cx="${x}" cy="672" r="13" fill="${g}"/><path d="M${x-22} 712Q${x} 676 ${x+22} 712Z" fill="${g}" stroke="${g2}" stroke-width="3"/><path d="M${x-20} 720H${x+20}" stroke="#FFF8E8" stroke-width="9" stroke-dasharray="1 11" stroke-linecap="round"/>`).join("")}
<path d="M694 846Q768 930 844 846L850 872Q768 966 688 872Z" fill="${g}" stroke="${g2}" stroke-width="3"/><path d="M690 884Q768 974 848 884" fill="none" stroke="#FFF8E8" stroke-width="12" stroke-dasharray="1 15" stroke-linecap="round"/><g fill="#B3223B">${[-54,-28,0,28,54].map((x,i)=>`<circle cx="${768+x}" cy="${[884,902,908,902,884][i]}" r="7"/>`).join("")}</g>
<path d="M672 868Q766 1130 866 868" fill="none" stroke="${g}" stroke-width="9"/><path d="M740 1040L767 1020L794 1040L767 1086Z" fill="${g}" stroke="${g2}" stroke-width="3"/><circle cx="767" cy="1048" r="10" fill="#B3223B"/>
`}
<!-- dupatta over the head, front edges -->
${p.south?`<path d="M690 846C640 900 600 1020 584 1180L560 1500H760C800 1260 860 1060 980 940C960 890 920 868 880 856C800 940 730 1060 690 1180Z" fill="url(#veil)"/><path d="M690 846C640 900 600 1020 584 1180L560 1500M980 940C860 1060 800 1260 760 1500" fill="none" stroke="${g}" stroke-width="20"/>${[-1,1].map(q=>Array.from({length:15},(_,i)=>flower(768+q*(66+Math.sin(i/14*2.4)*78),408+i*30,1.5,"#FFFDF2",i)).join("")).join("")}`:`<path d="M768 372C666 376 616 452 622 590C626 700 640 790 612 900C596 980 584 1060 580 1160L640 1130C650 1040 690 920 676 800C652 720 644 650 650 580C656 480 700 420 768 416C838 420 884 480 892 580C900 690 884 740 890 810C920 940 1010 1010 1040 1150L1150 1230C1110 1010 1000 850 966 700C950 640 960 590 948 540C930 430 868 374 768 372Z" fill="url(#veil)"/>
<path d="M640 1130C650 1040 690 920 676 800C652 720 644 650 650 580C656 480 700 420 768 416C838 420 884 480 892 580C900 690 884 740 890 810C920 940 1010 1010 1040 1150" fill="none" stroke="${p.suit?"#fff":g}" stroke-width="${p.suit?6:15}" stroke-linejoin="round"/><path d="M640 1130C650 1040 690 920 676 800C652 720 644 650 650 580C656 480 700 420 768 416C838 420 884 480 892 580C900 690 884 740 890 810C920 940 1010 1010 1040 1150" fill="none" stroke="${p.suit?"none":g2}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
<g fill="${g}" opacity="${p.suit?0:.75}">${Array.from({length:26},(_,i)=>{const t=i/25;return `<circle cx="${f(960+t*160+r(i,3)*30-40*Math.sin(t*3))}" cy="${f(620+t*700)}" r="6"/>`}).join("")}</g>
`}
<!-- varmala on both -->
${p.suit?"":garland(326,812,540,812,560,31,3.1)}${p.suit?"":garland(664,892,880,892,470,29,2.7,1)}
<rect width="1200" height="1500" fill="url(#bg)" opacity=".07"/></svg>`};
/* ---- the same couple from behind, close together, looking into the lights: no faces ---- */
const behind=(p)=>{const g="#E9B84E",g2="#B98022",skinG="#C68458",skinGs="#A5653F",skinB="#DDA077",skinBs="#BE7D57",hair="#24120F",hairL="#4A2A22";
const garland=(x1,y1,x2,y2,dip,n,s,o=0)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return flower(x1+(x2-x1)*t,y1+(y2-y1)*t+Math.sin(t*Math.PI)*dip,s,p.fl[(i+o)%3===0?2:(i+o)%3===1?0:1],i)}).join("");
const lg=(id,c,x2=1,y2=0)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${c.map((q,i)=>`<stop offset="${f(i/(c.length-1))}" stop-color="${q}"/>`).join("")}</linearGradient>`;
const turban=!p.suit&&!p.south;
// her veil or dupatta: over the crown, in by the neck, over the shoulders and down
const V="M716 412C604 414 552 508 560 628C564 700 566 746 548 800C520 866 462 930 440 1050C412 1200 404 1400 400 1660H1108C1104 1400 1084 1170 1030 1040C984 944 914 874 888 800C872 746 878 700 882 628C890 506 828 412 716 412Z";
const folds=[[-70,-250],[-38,-140],[-8,-30],[26,80],[58,190],[86,290]];
return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1500" viewBox="0 0 1200 1500"><defs>
<radialGradient id="bg" cx=".5" cy=".4" r=".85"><stop offset="0" stop-color="${p.bg[2]}"/><stop offset=".45" stop-color="${p.bg[1]}"/><stop offset="1" stop-color="${p.bg[0]}"/></radialGradient>
${lg("coat",[p.coat[2],p.coat[1],p.coat[0],p.coat[1]])}${lg("safa",[p.safa[1],p.safa[0],p.safa[2],p.safa[0]],1,.35)}${lg("veil",[p.veil[1],p.veil[0],p.veil[2],p.veil[0],p.veil[1]],1,.15)}${lg("choli",p.choli,0,1)}
<radialGradient id="lit" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="${p.bg[2]}" stop-opacity=".2"/><stop offset="1" stop-color="${p.bg[2]}" stop-opacity="0"/></radialGradient>
<clipPath id="cv"><path d="${V}"/></clipPath><filter id="b1"><feGaussianBlur stdDeviation="16"/></filter><filter id="b2"><feGaussianBlur stdDeviation="7"/></filter><filter id="b3"><feGaussianBlur stdDeviation="12"/></filter></defs>
<rect width="1200" height="1500" fill="url(#bg)"/>
<g filter="url(#b1)">${Array.from({length:38},(_,i)=>`<circle cx="${f(r(i,21)*1200)}" cy="${f(180+r(i,22)*900)}" r="${f(16+r(i,23)*46)}" fill="${i%3?p.bg[2]:"#fff"}" opacity="${f(.14+r(i,24)*.42)}"/>`).join("")}</g>
<g filter="url(#b2)">${[0,1,2,3].map(k=>Array.from({length:17},(_,i)=>{const t=i/16,x=k*300+t*300;return `<circle cx="${f(x)}" cy="${f(60+Math.sin(t*Math.PI)*(120+30*(k%2))+r(i,31+k)*16)}" r="${f(20+r(i,35+k)*14)}" fill="${i%5===2?p.leaf:p.fl[(i+k)%4]}" opacity=".95"/>`}).join("")).join("")}${Array.from({length:44},(_,i)=>{const s=i%2,x=s?1200-r(i,41)*150:r(i,41)*150;return `<circle cx="${f(x)}" cy="${f(i/44*1500)}" r="${f(26+r(i,42)*30)}" fill="${i%4===0?p.leaf:p.fl[i%4]}" opacity=".92"/>`}).join("")}</g>
<!-- him -->
<path d="M390 790C290 818 176 864 138 990C104 1106 92 1300 88 1500H760C764 1300 752 1100 726 980C700 880 610 822 540 790Z" fill="url(#coat)"/>
<path d="M466 850C470 1060 468 1280 466 1500" stroke="${p.coat[2]}" stroke-width="5" fill="none"/><path d="M232 1500C236 1320 226 1180 204 1080M664 1500C662 1340 668 1200 684 1100" stroke="${p.coat[2]}" stroke-width="6" fill="none" opacity=".8"/>
<g fill="${g}" opacity="${p.suit||p.south?0:.5}">${Array.from({length:42},(_,i)=>{const row=Math.floor(i/6),c=i%6;return `<path transform="translate(${196+c*92+(row%2)*46} ${940+row*88}) scale(1.5)" d="M0-10Q6 0 0 10Q-6 0 0-10ZM-9 2Q-3-2 0 6Q-7 8-9 2ZM9 2Q3-2 0 6Q7 8 9 2Z"/>`}).join("")}</g>
${p.suit?"":`<path d="M300 822C250 900 236 1180 244 1500H100C104 1280 112 1110 146 990C176 900 240 846 300 822Z" fill="${p.stole}"/><path d="M300 822C250 900 236 1180 244 1500" fill="none" stroke="${g}" stroke-width="13"/>`}
<path d="M400 660H532V800Q466 836 400 800Z" fill="${skinGs}"/><path d="M400 700Q466 740 532 700V660H400Z" fill="#000" opacity=".12"/>
<path d="M378 786Q466 742 554 786L566 826Q466 790 366 826Z" fill="${p.suit?"#fff":p.coat[0]}" stroke="${p.suit?"none":g}" stroke-width="6"/>${p.suit?`<path d="M362 806Q466 770 570 806L584 862Q466 822 348 862Z" fill="${p.coat[2]}"/>`:""}
<g fill="${skinG}"><path d="M352 540C326 526 318 556 330 590C338 616 352 622 362 612ZM580 540C606 526 614 556 602 590C594 616 580 622 570 612Z"/></g>
<path d="M348 500C340 610 372 700 408 712Q466 730 524 712C560 700 592 610 584 500C580 400 530 366 466 366C402 366 352 400 348 500Z" fill="${hair}"/>
${turban?`<path d="M324 520C300 380 366 274 470 270C586 270 636 384 608 520C602 566 560 604 466 606C372 604 332 566 324 520Z" fill="url(#safa)"/>
<g fill="none" stroke="${p.safa[1]}" stroke-width="7" stroke-linecap="round" opacity=".5"><path d="M334 420C400 330 520 300 590 372M326 486C400 392 530 356 612 446M338 552C420 470 530 430 612 508M396 594C470 550 550 512 604 536M420 286C390 306 356 350 344 392"/></g>
<path d="M350 566Q466 640 582 566L578 588Q466 662 354 588Z" fill="${g}"/>${p.plain?"":`<path d="M452 590C430 700 424 820 400 936L508 950C520 820 512 700 492 590Z" fill="url(#safa)"/><path d="M470 600C462 720 458 830 446 940" stroke="${p.safa[1]}" stroke-width="6" fill="none" opacity=".5"/><path d="M402 926L508 940" stroke="${g}" stroke-width="14"/>`}`:`<path d="M372 470C420 400 520 396 562 470M388 560C420 620 520 624 548 560" stroke="${hairL}" stroke-width="7" fill="none" opacity=".55" stroke-linecap="round"/>`}
${p.suit?"":garland(348,850,588,850,p.plain?64:88,17,3.1)}
<!-- her: leaning towards him -->
<g transform="rotate(-5 720 900) translate(24 0)">
${p.south?`<path d="M654 700H786V840Q880 846 914 900Q800 1010 720 1010Q640 1010 540 900Q576 846 654 838Z" fill="${skinB}"/><path d="M654 720Q720 770 786 720V700H654Z" fill="${skinBs}" opacity=".7"/>
<path d="M528 890C600 960 840 960 922 890C968 926 990 990 998 1080C1012 1240 1014 1400 1016 1660H474C474 1400 476 1240 484 1080C488 990 500 930 528 890Z" fill="url(#choli)"/><path d="M528 890C600 960 840 960 922 890" fill="none" stroke="${g}" stroke-width="16"/>
<path d="M820 838C900 850 960 900 990 1010C1016 1160 1020 1340 1024 1660H690C720 1300 760 1060 780 900Z" fill="url(#veil)"/><path d="M820 838C770 1000 730 1260 690 1660" fill="none" stroke="${g}" stroke-width="22"/><path d="M880 880C850 1040 830 1280 820 1520M940 940C930 1080 924 1300 924 1520" fill="none" stroke="${p.veil[1]}" stroke-width="6" opacity=".7"/>
<path d="M720 416C610 416 588 520 596 612C604 694 650 746 720 750C790 746 836 694 844 612C852 520 830 416 720 416Z" fill="${hair}"/><path d="M720 420V560M640 500Q680 440 716 430M800 500Q760 440 724 430" stroke="${hairL}" stroke-width="6" fill="none" opacity=".6"/>
<g fill="${skinB}"><path d="M600 590C582 580 578 606 586 634C592 654 602 656 608 648ZM840 590C858 580 862 606 854 634C848 654 838 656 832 648Z"/></g>${[590,850].map(x=>`<path d="M${x-16} 690Q${x} 652 ${x+16} 690Z" fill="${g}" stroke="${g2}" stroke-width="3"/>`).join("")}
<path d="M672 730C690 900 694 1100 706 1290Q720 1316 734 1290C746 1100 750 900 768 730Z" fill="${hair}"/>${Array.from({length:9},(_,i)=>`<path d="M${f(684+i*2.4)} ${776+i*58}Q720 ${808+i*58} ${f(756-i*2.4)} ${776+i*58}" stroke="${hairL}" stroke-width="7" fill="none"/>`).join("")}
${[0,1,2,3].map(k=>Array.from({length:15-k*2},(_,i)=>{const t=i/(14-k*2)-.5;return flower(720+t*(196-k*22),640+k*32+Math.cos(t*3.1)*34,1.8,"#FFFDF2",i+k*7)}).join("")).join("")}${Array.from({length:6},(_,i)=>flower(720,800+i*82,1.9,i%2?"#FFFDF2":p.fl[3],i)).join("")}<circle cx="720" cy="552" r="26" fill="${g}" stroke="${g2}" stroke-width="4"/><circle cx="720" cy="552" r="9" fill="#B3223B"/>
<g fill="${g}"><circle cx="706" cy="1300" r="9"/><circle cx="734" cy="1300" r="9"/><circle cx="720" cy="1316" r="11"/></g>`:p.suit?`<path d="M656 700H784V850Q860 852 894 890Q800 1010 720 1016Q640 1010 546 890Q580 852 656 846Z" fill="${skinB}"/><path d="M656 720Q720 770 784 720V700H656Z" fill="${skinBs}" opacity=".7"/>
<path d="M530 892C590 916 640 1010 720 1040C800 1010 860 916 916 892C968 926 990 990 998 1080C1012 1240 1014 1400 1016 1660H474C474 1400 476 1240 484 1080C488 990 500 930 530 892Z" fill="url(#choli)"/><path d="M530 892C590 916 640 1010 720 1040C800 1010 860 916 916 892" fill="none" stroke="#fff" stroke-width="10"/>${Array.from({length:8},(_,i)=>`<circle cx="720" cy="${1080+i*52}" r="8" fill="#D9D3CC"/>`).join("")}
<path d="M720 430C616 430 594 526 600 612C606 690 650 742 720 746C790 742 834 690 840 612C846 526 824 430 720 430Z" fill="${hair}"/><ellipse cx="720" cy="640" rx="78" ry="66" fill="#301914"/><path d="M660 640Q720 580 780 640M668 668Q720 612 772 668M690 690Q720 660 752 690" stroke="${hairL}" stroke-width="6" fill="none"/>
<path d="M642 566C580 760 500 1080 440 1660H1012C956 1080 860 760 798 566Q720 620 642 566Z" fill="#fff" opacity=".74"/><g stroke="#DCE2E8" stroke-width="7" fill="none" opacity=".9"><path d="M668 590C620 820 570 1140 540 1520M702 604C680 840 660 1160 650 1520M738 604C756 840 776 1160 790 1520M772 590C820 820 866 1140 896 1520"/></g>
${Array.from({length:11},(_,i)=>flower(640+i*16,560+Math.sin(i/10*Math.PI)*42,2.1,p.fl[i%3],i)).join("")}`:`<path d="${V}" fill="url(#veil)"/><g clip-path="url(#cv)"><g filter="url(#b3)" fill="none" stroke="${p.veil[1]}" stroke-width="20" opacity=".55">${folds.map(([a,b])=>`<path d="M${720+a} 640C${720+a*1.1} 860 ${720+b*.7} 1060 ${720+b} 1520"/>`).join("")}<path d="M590 760Q720 820 850 760" stroke-width="26"/></g>
<g fill="none" stroke="${p.veil[2]}" stroke-width="5" opacity=".7">${folds.map(([a,b])=>`<path d="M${734+a} 660C${734+a*1.1} 870 ${734+b*.7} 1070 ${734+b} 1520"/>`).join("")}</g>
<g fill="${g}" opacity=".85">${Array.from({length:60},(_,i)=>{const row=Math.floor(i/6),y=520+row*104,c=i%6-2.5+(row%2)*.5,w=row<3?46:46+(row-2)*13;return `<path transform="translate(${f(720+c*w)} ${y}) scale(1.25)" d="M0-9L3-3L9 0L3 3L0 9L-3 3L-9 0L-3-3Z"/>`}).join("")}</g></g>
<path d="${V}" fill="none" stroke="${g}" stroke-width="14"/><path d="${V}" fill="none" stroke="${g2}" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>`}
</g><rect width="1200" height="1500" fill="url(#lit)"/></svg>`};
const b=await pp.launch({headless:true});const p=await b.newPage();await p.setViewport({width:1200,height:1500,deviceScaleFactor:.75});
const args=process.argv.slice(2),only=args.find(a=>a.startsWith("--only="))?.slice(7).split(",");
const out=args.find(a=>!a.startsWith("--"))||"public/sample";mkdirSync(out,{recursive:true});
for(let i=0;i<L.length;i++)for(const [name,pose,q] of [[NAMES[i],art,80],[NAMES[i]+"-2",behind,74]]){if(only&&!only.includes(name))continue;await p.setContent('<body style="margin:0">'+pose(L[i]));writeFileSync(out+"/"+name+".webp",await p.screenshot({type:"webp",quality:q}));}
await b.close();
