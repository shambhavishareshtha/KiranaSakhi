import { useId } from 'react'

export function ShopScene({ pose = 0, compact = false }: { pose?: number; compact?: boolean }) {
  const uid = useId()
  const ref = (name: string) => `#${uid}-${name}`
  const paint = (name: string) => `url(${ref(name)})`
  return (
    <svg className="shop-scene" data-pose={pose} viewBox={compact ? '79 117 667 578' : '0 0 800 710'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={uid+'-wall'} x2=".9" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#916841"/><stop offset="1" stopColor="#3c3425"/></linearGradient>
        <linearGradient id={uid+'-shirt'} x2="1" y2=".8"><stop stopColor="#e4b276"/><stop offset=".52" stopColor="#b67b4a"/><stop offset="1" stopColor="#855237"/></linearGradient>
        <linearGradient id={uid+'-counter'} x2="0" y2="1"><stop stopColor="#f3c181"/><stop offset="1" stopColor="#a46941"/></linearGradient>
        <linearGradient id={uid+'-wood'} x2="1" y2="1"><stop stopColor="#315645"/><stop offset="1" stopColor="#193b31"/></linearGradient>
        <radialGradient id={uid+'-light'}><stop stopColor="#ffcf8b" stopOpacity=".49"/><stop offset="1" stopColor="#ffcc83" stopOpacity="0"/></radialGradient>
        <radialGradient id={uid+'-shade'}><stop offset=".45" stopColor="#27170e" stopOpacity="0"/><stop offset="1" stopColor="#211911" stopOpacity=".53"/></radialGradient>
        <pattern id={uid+'-paper'} width="181" height="127" patternUnits="userSpaceOnUse">
          <rect width="181" height="127" filter={paint('grain')} opacity=".28"/>
        </pattern>
        <filter id={uid+'-grain'} x="0%" y="0%" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".61" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
        <pattern id={uid+'-rattan'} width="9" height="8" patternUnits="userSpaceOnUse"><path d="m0 0 9 7M-1 7l4 3M7-1l4 3" stroke="#532f20" strokeWidth="1" opacity=".36"/><path d="M0 4h9" stroke="#edbb76" opacity=".52"/></pattern>
        <g id={uid+'-jar'}>
          <path d="M5 9h29v7q7 5 7 13v38q0 6-7 7H6q-6 0-6-7V30q0-10 5-14Z" fill="#e2b985" opacity=".86"/>
          <path d="M4 36q12-6 33 0v30q-1 4-6 5H8q-5-1-4-5Z" fill="currentColor"/>
          <path d="M6 28v34m28-41q3 5 3 13" stroke="#fff1c6" strokeWidth="2" opacity=".46" strokeLinecap="round"/>
          <rect x="4" y="5" width="31" height="10" rx="3" fill="#a64938"/><path d="M7 9h25" stroke="#e58a61" opacity=".55"/>
          <rect x="9" y="44" width="23" height="13" rx="2" fill="#ead39d" opacity=".9"/><path d="M14 49h12m-11 4h8" stroke="#775139" strokeWidth="1"/>
        </g>
        <g id={uid+'-bottle'}>
          <path d="M10 2h13v17q0 7 7 13l3 37q0 5-5 6H5q-5 0-5-5l3-38q0-4 7-12Z" fill="currentColor"/>
          <path d="M7 35v31m19-27 1 28M11 22h11" fill="none" stroke="#fdf0c0" strokeWidth="2" strokeLinecap="round" opacity=".48"/>
          <rect x="9" width="15" height="8" rx="2" fill="#ad4a37"/><rect x="4" y="43" width="25" height="19" rx="2" fill="#e5b661"/><path d="M7 48h19m-16 8h13" stroke="#77523a"/>
        </g>
        <g id={uid+'-tin'}><rect width="38" height="56" rx="4" fill="currentColor"/><path d="M0 7h38M0 48h38" stroke="#edcb8c" opacity=".6"/><rect x="5" y="19" width="28" height="19" rx="2" fill="#e3c798"/><path d="M10 25h16m-13 7h10" stroke="#88583b"/></g>
        <g id={uid+'-parcel'}><path d="m0 14 18-14h83l14 13v67H0z" fill="#b07e4d"/><path d="m0 14 18-14h83l14 13z" fill="#dfad73"/><path d="M0 14h115m-58 0v66m-4-65 1-15" stroke="#835333" strokeWidth="2"/><path d="M53 0h11l4 14v21l-5-3-4 5V14z" fill="#e7c698"/><path d="M9 54h32v16H9z" fill="#e6c59a"/><path d="M14 59h21m-21 5h13" stroke="#94683e" strokeWidth="1.5"/></g>
        <g id={uid+'-sack'}><path d="M22 7q31-9 50 0l-5 15q28 32 26 83-4 12-19 15H19q-19-3-18-17 0-38 25-81z" fill="currentColor"/><path d="M8 103q24 8 76 2M26 22q18 4 42 0m-12 3q19 18 25 65M28 29Q14 52 12 81" fill="none" stroke="#704b31" strokeOpacity=".45" strokeWidth="2"/><ellipse cx="47" cy="7" rx="25" ry="7" fill="#e7c390"/><ellipse cx="47" cy="7" rx="18" ry="4" fill="#f7dbab"/><path d="M24 54h43v28H24z" fill="#a45840" opacity=".69"/><path d="M30 61h31m-27 7h22m-17 7h12" stroke="#f2cca2" strokeWidth="2" opacity=".68"/></g>
      </defs>

      <path fill={paint('wall')} d="M0 0h800v710H0z"/>
      <g className="scene-shelves">
        <g opacity=".78">
          <path d="M176 28h238l11 11v26l-11 10H176l-11-10V39z" fill="#4a4935" stroke="#a88252" strokeWidth="2"/>
          <path d="M185 35h221l10 9v14l-10 9H185l-10-9V44z" fill="none" stroke="#b99a64" strokeWidth=".8"/>
          <text x="295" y="58" textAnchor="middle" fill="#d8bc88" fontSize="21" fontWeight="650" lang="hi">किराना दुकान</text>
        </g>
        <path d="M37 83h528v347H37z" fill="#40362a"/>
        <path d="M53 101h493v311H53z" fill="#70533a"/>
        <path d="M54 111h492v303H54z" fill="#3d3729" opacity=".72"/>
        <path d="M559 0h241v470H559z" fill="#835c3d"/>
        <path d="M616 130h162v309H616z" fill="#3c4433"/>
        <path d="M629 145h134v284H629z" fill="#a99465"/>
        <path d="M629 257h134v175H629z" fill="#736b48"/>
        <ellipse cx="666" cy="189" rx="38" ry="43" fill="#e4bd7a" opacity=".7"/>
        <path d="M629 251l57-17 77 10v165H629Z" fill="#787c57"/>
        <path d="M637 155h117v110H637zm0 118h117v161H637z" fill="none" stroke="#4e4a37" strokeWidth="5"/>
        <path d="M696 146v289M621 268h149" stroke="#554a35" strokeWidth="7"/>
        <path d="M32 83h539v18H32zM38 181h523v12H38zM37 273h527v14H37zM40 377h524v14H40z" fill="#a27147"/>
        <path d="M38 101h12v320H38zM547 99h17v339h-17z" fill="#63412d"/>
        <path d="M37 87h523m-518 97h516m-514 93h514M49 381h505" stroke="#c69660" strokeWidth="2" opacity=".67"/>
        <g>
          <use href={ref('tin')} x="68" y="124" style={{color:'#aa674b'}}/><use href={ref('tin')} x="109" y="124" style={{color:'#ac864f'}}/><use href={ref('tin')} x="150" y="124" style={{color:'#856448'}}/>
          <use href={ref('jar')} x="206" y="105" style={{color:'#a87e48'}}/><use href={ref('jar')} x="251" y="105" style={{color:'#9e6c40'}}/><use href={ref('jar')} x="297" y="105" style={{color:'#79814f'}}/><use href={ref('jar')} x="343" y="105" style={{color:'#ae7744'}}/>
          <use href={ref('tin')} x="408" y="123" style={{color:'#706f47'}}/><use href={ref('tin')} x="450" y="123" style={{color:'#9d6546'}}/><use href={ref('tin')} x="490" y="123" style={{color:'#b18a54'}}/>
          <use href={ref('jar')} x="63" y="198" style={{color:'#a56941'}}/><use href={ref('jar')} x="110" y="198" style={{color:'#718051'}}/><use href={ref('jar')} x="157" y="198" style={{color:'#c4984f'}}/>
          <use href={ref('bottle')} x="225" y="197" style={{color:'#ab782a'}}/><use href={ref('bottle')} x="262" y="197" style={{color:'#bd8e38'}}/><use href={ref('bottle')} x="299" y="197" style={{color:'#946b2d'}}/>
          <use href={ref('bottle')} x="380" y="197" style={{color:'#ae812d'}}/><use href={ref('bottle')} x="417" y="197" style={{color:'#9b742f'}}/><use href={ref('jar')} x="480" y="198" style={{color:'#73492f'}}/>
          <use href={ref('jar')} x="66" y="301" style={{color:'#aa774e'}}/><use href={ref('jar')} x="115" y="301" style={{color:'#bf8c56'}}/><use href={ref('jar')} x="165" y="301" style={{color:'#899260'}}/><use href={ref('jar')} x="214" y="301" style={{color:'#aa7046'}}/>
          <use href={ref('tin')} x="469" y="319" style={{color:'#9f764b'}}/><use href={ref('tin')} x="508" y="319" style={{color:'#a26944'}}/>
        </g>
        <path d="M57 392h471v59H57z" fill="#60452e"/><path d="M61 420h465M62 438h465" stroke="#a3754e" opacity=".52"/>
        <path d="M569 78h227v13H569z" fill="#63462f"/>
        <path d="M583 93h101v32H583z" fill="#c49b64"/><path d="M593 102h81m-69 7h57m-51 7h45" stroke="#654939" strokeWidth="2" opacity=".68"/>
        <path d="M551 7q94 50 249 45" fill="none" stroke="#58462e" strokeWidth="2"/>
        <path d="m622 37 4 25 20-19m30 6 6 26 17-25m34 2 10 24 15-24m19 0 9 22 12-21" fill="#bd6550" stroke="#a76a43" strokeWidth="1.5"/>
      </g>
      <ellipse className="scene-light" cx="470" cy="360" rx="390" ry="330" fill={paint('light')}/>
      <g className="scene-helpers">
        <path d="M654 365q9-48 55-58 46 0 54 40l14 79-132 7z" fill="#777f59" stroke="#555c43" strokeWidth="3"/>
        <path d="M697 289v28q16 16 30-3l-2-28z" fill="#a76e4d"/>
        <path d="M683 252q-4 25 10 43 15 16 33 1 14-12 16-40-1-25-29-25-26-1-30 21z" fill="#bc835b"/>
        <path d="M682 262q-7-27 12-33 24-14 43 8l4 19q-12-3-15-15-15 15-40 14l-2 10z" fill="#3c3327"/>
        <path d="M702 271h3m18-1h3m-14 16 10-1" stroke="#4d382b" strokeWidth="2" strokeLinecap="round"/>
        <path d="M670 344q10 20 2 47l31 5-3 14q-47 6-57-16-3-24 8-41z" fill="#ad7956"/><path d="M739 349q15 6 19 36l-27 11-8-10 16-12z" fill="#aa7553"/>
        <use href={ref('parcel')} transform="translate(694 354) scale(.65)"/>
        <path d="M565 352q1-42 34-53 37-5 55 35l7 97-102 1z" fill="#9c5042"/>
        <path d="M586 270q0 34 17 41 16 6 31-12l7-28-9-22-40-2z" fill="#b77754"/>
        <path d="M585 276q-13-28 11-34 28-10 43 9l2 23-8 1-4-17q-28 9-38 7l-1 14z" fill="#3b3028"/>
        <path d="M600 277h4m19-1h4m-18 15 12-1" stroke="#563a2d" strokeWidth="2" strokeLinecap="round"/>
        <path d="M572 343q-11 28 9 48l43 16 4-11-33-21-6-31m46-6 21 34-14 14-11-24" fill="#b77956"/>
      </g>

      <g className="scene-shopkeeper">
        <path d="M313 464V398q0-57 80-57 66 0 69 42v100z" fill="#613f2d"/>
        <g className="scene-torso">
        <path className="scene-body" d="M347 334q34-19 92-12l44 15q48 13 59 54l-27 78-210 10-24-65q8-57 66-80z" fill={paint('shirt')} stroke="#7d5037" strokeWidth="3"/>
        <path d="m357 333 45 29 14-21 20 20 36-29-34-12z" fill="#e2a773"/>
        <path d="M415 359q-5 42 1 93m-64-84-18 62m147-62 19 56m-154-28q23 10 51 9m47-4q32 7 47-4" fill="none" stroke="#87593e" strokeWidth="2.5" opacity=".56"/>
        <path d="M445 386h34v22l-18 8-16-8z" fill="#ad764c" stroke="#926042" strokeWidth="1.5"/><path d="M456 386v-12h4v12" fill="#345951"/>
        </g>
        <g className="scene-head">
          <path d="M381 278h62l-1 45 11 8q-21 19-42 16-22-5-37-17l9-10z" fill="#a66347"/>
          <path d="M384 300q27 19 57 1l-3 15q-22 17-48 3z" fill="#824932" opacity=".58"/>
          <path d="M365 249q-13-8-16 3-1 14 12 25l12-1m77-28q16-12 18 3-2 19-15 24l-7-3" fill="#b37855" stroke="#895338" strokeWidth="2"/>
          <path d="M365 222q3-38 42-40 52-3 53 46l-7 54q-8 30-35 34-30-1-48-27-9-16-5-67z" fill="#bf8058" stroke="#885134" strokeWidth="2"/>
          <path d="M367 250q0-22 11-33 8 9 31 3 25-5 28-17 14 13 16 43l8-3q12-37-7-54-13-18-44-14-26-10-45 10-14 15-10 43l5 25z" fill="#302921"/>
          <path d="M371 203q15-23 43-20m-40 25q21-15 44-16m-20 15q29-7 40-18" fill="none" stroke="#5f4937" strokeWidth="2" strokeLinecap="round"/>
          <path d="M376 258q5-11 12-9m51-3q6 2 10 13" fill="none" stroke="#d29b71" strokeWidth="5" opacity=".68"/>
          <path className="scene-brows" d="M379 238q10-8 22-2m22 1q10-6 21 0" fill="none" stroke="#483127" strokeWidth="4" strokeLinecap="round"/>
          <path className="scene-worried-brows" d="M379 241q12-2 22-11m22 0q9 8 21 10" opacity="0" fill="none" stroke="#483127" strokeWidth="4" strokeLinecap="round"/>
          <path d="M382 248q7 4 15 0m29 0q7 4 14 0" fill="none" stroke="#49352a" strokeWidth="2.8" strokeLinecap="round"/>
          <path d="M411 244q-2 14-6 19 4 6 14 2" fill="none" stroke="#8e563b" strokeWidth="2.4" strokeLinecap="round"/>
          <path d="M392 279q5-13 18-10 14-5 26 8-11 5-23 2-11 4-21 0z" fill="#423026"/>
          <path className="scene-mouth" d="M403 286q10 4 20-2" fill="none" stroke="#744331" strokeWidth="2.6" strokeLinecap="round"/>
          <path className="scene-frown" d="M402 287q11-6 22 0" opacity="0" fill="none" stroke="#744331" strokeWidth="2.6" strokeLinecap="round"/>
          <ellipse className="scene-speaking" cx="414" cy="286" rx="9" ry="5" fill="#733c2d" opacity="0"/>
          <path d="M405 299q8 3 15 0" fill="none" stroke="#a9694a" strokeWidth="2" strokeLinecap="round"/>
        </g>
        <path d="M0 462h800v248H0z" fill={paint('wood')}/>
        <path d="m29 546 731-5v123l-731 14z" fill="#244639" stroke="#51725a" strokeWidth="3"/>
        <path d="M95 551v117m92-116v115m91-116v114m90-115v111m90-111v109m90-110v109m90-109v107" stroke="#456953" strokeWidth="2"/>
        <path d="M0 669 800 657v53H0z" fill="#344738"/>
        <path d="m0 460 250-36 432 4 118 29v70L0 544z" fill={paint('counter')}/>
        <path d="m0 501 800-6v32L0 544z" fill="#8e5e3c"/>
        <path d="m0 504 800-8m-800 37 800-17M58 473q173-20 325-12m118 8q176-4 264 3M83 489l208-13m234 10 151-6" fill="none" stroke="#f6d095" strokeWidth="2" opacity=".49"/>
        <ellipse cx="413" cy="467" rx="123" ry="17" fill="#865636" opacity=".31"/>
        <g className="scene-book">
          <path d="m321 449 71-10 105 10-21 39-92-8-85 2z" fill="#674634"/>
          <path d="m321 446 73-9 95 10-19 35-87-7-78 2z" fill="#e9c997"/>
          <path d="m321 443 72-7 12 4 81 4-17 33-78-6-83 4z" fill="#f4dfb3"/>
          <path d="m392 438-8 35m-53-22 47-4m-51 11 49-4m-50 10 46-4m32-10 60 3m-62 4 57 4m-59 3 45 4" fill="none" stroke="#ae895f" strokeWidth="1.2"/>
          <path d="m337 450 10 1 4-3 7 1 4-2 7 1m39 9 7-2 5 4 8-2 7 3 5-2 12 2" fill="none" stroke="#53614c" strokeWidth="1.6" strokeLinecap="round"/>
        </g>
        <g className="scene-left-arm">
          <path d="M287 398q32-15 64 9l-4 15q-1 5 31 10l18 10q5 6-3 9l-21 1-20-5q-39 2-63-14-11-13-2-35z" fill="#bb7b54" stroke="#8d563c" strokeWidth="2"/>
          <path d="M287 399q0-15 10-28 21 9 53 29l-5 18q-23-13-58-19z" fill="#cf9661"/>
          <path d="m370 440 22 5m-19 0 15 4" stroke="#995c42" strokeWidth="1.7" strokeLinecap="round"/>
        </g>
        <g className="scene-raised-arm" opacity="0">
          <path d="M291 392q10-15 37-5l10-29 9-44 3-26q1-10 6-19l6-11q4-4 7 0l-4 15 8-8q5-2 6 3l-5 11-9 18-3 24q-4 56-30 106-8 16-26 12-20-8-15-47z" fill="#bf8058" stroke="#8d563c" strokeWidth="2"/>
          <path d="M286 395q2-17 12-29 25 10 32 22l-10 22q-23-1-34-15z" fill="#cb925e" stroke="#a56f49" strokeWidth="1.5"/>
          <path d="m355 283 10-10m-7 19 15-13m-11 18-7 8" fill="none" stroke="#9b5e42" strokeWidth="1.7" strokeLinecap="round"/>
        </g>
        <g className="scene-right-arm">
          <path d="M539 396q13 17-2 32-28 16-55 9l-23 6-19-10-17 4q-8-3-1-8l20-10 18 2 52-18z" fill="#bb7b54" stroke="#8d563c" strokeWidth="2"/>
          <path d="M490 403q13-23 14-41 30 11 37 39-22 15-42 15z" fill="#bf8756"/>
          <path d="m428 433 20 9m-16-14 18 7" stroke="#975b41" strokeWidth="1.7" strokeLinecap="round"/>
          <path d="m451 420-24 32" stroke="#355448" strokeWidth="4" strokeLinecap="round"/><path d="m427 452-3 5" stroke="#583629" strokeWidth="2"/>
        </g>
      </g>

      <g className="scene-foreground">
        <g transform="translate(117 381)">
          <ellipse cx="61" cy="98" rx="69" ry="11" fill="#6f4a2d" opacity=".37"/>
          <path d="M6 79q0-8 14-10h74q15 5 15 13l-3 13H9z" fill="#375d4c" stroke="#2d4638" strokeWidth="3"/>
          <path d="m52 69 5-30h18l7 30z" fill="#486752"/>
          <path d="M24 40h99q-3 21-49 23-40 0-50-23z" fill="#978364" stroke="#5e5343" strokeWidth="2"/>
          <ellipse cx="74" cy="40" rx="50" ry="9" fill="#d1b990" stroke="#746249" strokeWidth="2"/>
          <path d="M28 40q43 12 91 0" fill="none" stroke="#e8d0a6" strokeWidth="2"/>
          <rect x="33" y="74" width="44" height="15" rx="3" fill="#e3cda0"/><path d="M40 81h29m-16-5v10" stroke="#785d44" strokeWidth="1.3"/>
        </g>
        <g transform="translate(649 358)"><use href={ref('parcel')} transform="translate(17 0) scale(.78)"/><use href={ref('parcel')} transform="translate(0 57) scale(1.03 .86)"/></g>
        <use href={ref('jar')} transform="translate(581 386) scale(.95)" style={{color:'#bd854b'}}/>
        <use href={ref('jar')} transform="translate(619 401) scale(.65)" style={{color:'#8d7442'}}/>
        <g transform="translate(-10 545)"><use href={ref('sack')} transform="scale(1.03 1.23)" style={{color:'#b58a5d'}}/><use href={ref('sack')} transform="translate(66 29) scale(.91 1)" style={{color:'#c49a70'}}/></g>
        <path d="M646 625q61-33 154-10v95H631l1-63z" fill="#9b6647"/>
        <path d="M646 625q61-33 154-10v95H631l1-63z" fill={paint('rattan')}/>
        <path d="M634 646q81-17 166-8m-165 12q79-16 165-7m-156-17q69-27 156-11" fill="none" stroke="#d29a66" strokeWidth="4"/>
        <path d="M669 620q-4-24 13-30 9-5 18 7 3-27 23-27 13 2 20 21 14-18 26-11 11 5 13 25z" fill="#8d6140"/>
        <path d="M682 607q-4-14 7-15m21 2q3-18 13-17m20 23q12-14 23-14" fill="none" stroke="#dd9f58" strokeWidth="3" strokeLinecap="round"/>
      </g>
      <g className="scene-paperwork" opacity="0" transform="translate(0)">
        <g className="scene-paper paper-left"><path d="m159 247 71-18 15 88-73 15z" fill="#f6deb0" stroke="#a17a55"/><path d="m174 266 45-11m-43 21 44-11m-41 22 44-11m-41 23 38-9" stroke="#a37b57" strokeWidth="2"/><circle cx="187" cy="310" r="5" fill="#a83d32"/></g>
        <g className="scene-paper paper-right"><path d="m538 214 72 14-10 77-73-15z" fill="#ecd2a4" stroke="#a17a55"/><path d="m549 240 48 9m-49 2 45 9m-47 2 31 6" stroke="#a37b57" strokeWidth="2"/><path d="m544 274 7 7 17-11" fill="none" stroke="#46705a" strokeWidth="3"/></g>
        <g className="scene-paper paper-top"><path d="m466 107 42 4-5 60-42-4z" fill="#dfb976"/><path d="m472 128 26 3m-27 5 24 3m-25 5 20 2" stroke="#966741" strokeWidth="1.5"/></g>
      </g>
      <g className="scene-speech" opacity="0">
        <path className="scene-wave-path" d="M482 255q52-30 122-44 45-8 91 4" fill="none" stroke="#f6dba5" strokeWidth="2.5" strokeDasharray="3 8" strokeLinecap="round"/>
        <g className="scene-wave" fill="none" stroke="#f8d999" strokeWidth="3" strokeLinecap="round">
          <path d="M491 249v11"/><path d="M499 242v21"/><path d="M507 238v22"/><path d="M515 232v23"/><path d="M523 233v16"/>
        </g>
        <g transform="translate(616 165)"><g className="scene-record">
          <rect width="123" height="77" rx="9" fill="#f5eadd" stroke="#a18454" strokeWidth="2"/>
          <path d="M15 23h57m-57 11h40m-40 24h44" stroke="#8b976e" strokeWidth="2.4" strokeLinecap="round"/>
          <circle cx="94" cy="49" r="15" fill="#2b614d"/><path d="m87 48 5 5 8-10" fill="none" stroke="#f5ead9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </g></g>
      </g>
      <rect width="800" height="710" fill={paint('shade')} pointerEvents="none"/>
      <rect width="800" height="710" fill={paint('paper')} opacity=".54" style={{mixBlendMode:'soft-light'}} pointerEvents="none"/>
    </svg>
  )
}

