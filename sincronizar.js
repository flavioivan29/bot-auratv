const axios = require('axios');
const fs = require('fs');
const path = require('path');

const IPTV_URL = process.env.IPTV_URL || "http://redworld.pro:8880/get.php?username=JuanVenegas&password=7SJ3aNs6qByf&type=m3u_plus";

const ARCHIVO_CANALES_JSON = path.join(__dirname, 'canales_jsonbin.json');
const ARCHIVO_PELICULAS_JSON = path.join(__dirname, 'peliculas_2025_2026.json');
const ARCHIVO_M3U = path.join(__dirname, 'canales_argentinos.m3u');

// Configuración opcional para subir automáticamente a JSONBin
const JSONBIN_BIN_ID = process.env.JSONBIN_BIN_ID || "";
const JSONBIN_API_KEY = process.env.JSONBIN_MASTER_KEY || process.env.JSONBIN_API_KEY || "";

const regexFormatoSerie = /\b(S\d+E\d+|temporada|temp|t\d+|capitulo|cap)\b/i;

const GRILLA_ARGENTINA = [
    // Interés general
    { dial: 2, nombre: "Canal 2 Info Flow", category: "Interés general", tvgId: "Canal2InfoFlow.ar", aliases: ["canal 2 info flow", "info flow"] },
    { dial: 7, nombre: "Somos AMBA", category: "Interés general", tvgId: "SomosAMBA.ar", aliases: ["somos amba"] },
    { dial: 8, nombre: "Metro", category: "Interés general", tvgId: "Metro.ar", aliases: ["metro", "canal metro"] },
    { dial: 9, nombre: "America 2", category: "Interés general", tvgId: "AmericaTV.ar", aliases: ["america 2", "america tv", "américa tv", "america hd"] },
    { dial: 10, nombre: "Telefe AMBA", category: "Interés general", tvgId: "Telefe.ar", aliases: ["telefe"] },
    { dial: 11, nombre: "Tv Publica", category: "Interés general", tvgId: "TVPublica.ar", aliases: ["tv publica", "tv pública", "television publica"] },
    { dial: 12, nombre: "Eltrece AMBA", category: "Interés general", tvgId: "ElTrece.ar", aliases: ["eltrece", "el trece", "canal 13"] },
    { dial: 13, nombre: "Elnueve", category: "Interés general", tvgId: "ElNueve.ar", aliases: ["elnueve", "el nueve", "canal 9"] },
    { dial: 14, nombre: "TN", category: "Interés general", tvgId: "TN.ar", aliases: ["tn", "todo noticias"] },
    { dial: 15, nombre: "A 24", category: "Interés general", tvgId: "A24.ar", aliases: ["a 24", "a24"] },
    { dial: 16, nombre: "C5N", category: "Interés general", tvgId: "C5N.ar", aliases: ["c5n"] },
    { dial: 17, nombre: "Cronica TV", category: "Interés general", tvgId: "CronicaTV.ar", aliases: ["cronica", "crónica"] },
    { dial: 18, nombre: "26 TV", category: "Interés general", tvgId: "Canal26.ar", aliases: ["26 tv", "canal 26"] },
    { dial: 19, nombre: "La Nacion TV", category: "Interés general", tvgId: "LNPlus.ar", aliases: ["la nacion", "la nación", "ln+", "ln plus"] },
    { dial: 20, nombre: "Ciudad Magazine", category: "Interés general", tvgId: "CiudadMagazine.ar", aliases: ["ciudad magazine", "magazine"] },
    { dial: 21, nombre: "NET TV", category: "Interés general", tvgId: "NetTV.ar", aliases: ["net tv"] },
    { dial: 22, nombre: "Encuentro", category: "Interés general", tvgId: "Encuentro.ar", aliases: ["encuentro"] },
    { dial: 23, nombre: "CNN en espanol", category: "Interés general", tvgId: "CNNEspanol.ar", aliases: ["cnn en espanol", "cnn en español"] },
    { dial: 24, nombre: "IP Informacion Periodistica", category: "Interés general", tvgId: "IPNoticias.ar", aliases: ["ip informacion", "ip noticias", "informacion periodistica"] },
    { dial: 25, nombre: "Bravo Tv", category: "Interés general", tvgId: "BravoTV.ar", aliases: ["bravo tv"] },
    { dial: 30, nombre: "KZO", category: "Interés general", tvgId: "KZO.ar", aliases: ["kzo"] },
    { dial: 36, nombre: "Diputados TV", category: "Interés general", tvgId: "DiputadosTV.ar", aliases: ["diputados tv"] },
    { dial: 90, nombre: "Canal 90", category: "Interés general", tvgId: "Canal90.ar", aliases: ["canal 90"] },
    { dial: 515, nombre: "Canal de la Ciudad", category: "Interés general", tvgId: "CanalDeLaCiudad.ar", aliases: ["canal de la ciudad"] },
    { dial: 519, nombre: "Somos La Plata", category: "Interés general", tvgId: "SomosLaPlata.ar", aliases: ["somos la plata"] },
    { dial: 520, nombre: "Somos Rosario", category: "Interés general", tvgId: "SomosRosario.ar", aliases: ["somos rosario"] },
    { dial: 522, nombre: "Somos Santa Fe", category: "Interés general", tvgId: "SomosSantaFe.ar", aliases: ["somos santa fe"] },
    { dial: 523, nombre: "Somos Salta-Jujuy", category: "Interés general", tvgId: "SomosSaltaJujuy.ar", aliases: ["somos salta", "somos jujuy"] },
    { dial: 524, nombre: "Somos Rafaela", category: "Interés general", tvgId: "SomosRafaela.ar", aliases: ["somos rafaela"] },
    { dial: 525, nombre: "Somos Mar del Plata", category: "Interés general", tvgId: "SomosMarDelPlata.ar", aliases: ["somos mar del plata"] },
    { dial: 526, nombre: "Somos El Valle", category: "Interés general", tvgId: "SomosElValle.ar", aliases: ["somos el valle"] },
    { dial: 539, nombre: "Canal C", category: "Interés general", tvgId: "CanalC.ar", aliases: ["canal c"] },
    { dial: 544, nombre: "TV Universidad LP", category: "Interés general", tvgId: "TVUniversidadLP.ar", aliases: ["tv universidad"] },

    // Deporte
    { dial: 100, nombre: "Deportv", category: "Deporte", tvgId: "DeporTV.ar", aliases: ["deportv"] },
    { dial: 101, nombre: "TyC Sports", category: "Deporte", tvgId: "TyCSports.ar", aliases: ["tyc sports"] },
    { dial: 102, nombre: "ESPN 2", category: "Deporte", tvgId: "ESPN2.ar", aliases: ["espn 2", "espn2"] },
    { dial: 103, nombre: "ESPN", category: "Deporte", tvgId: "ESPN.ar", aliases: ["espn"] },
    { dial: 104, nombre: "ESPN 3", category: "Deporte", tvgId: "ESPN3.ar", aliases: ["espn 3", "espn3"] },
    { dial: 105, nombre: "ESPN 4", category: "Deporte", tvgId: "ESPN4.ar", aliases: ["espn 4", "espn4"] },
    { dial: 106, nombre: "Fox Sports", category: "Deporte", tvgId: "FoxSports.ar", aliases: ["fox sports"] },
    { dial: 107, nombre: "Fox Sports 2", category: "Deporte", tvgId: "FoxSports2.ar", aliases: ["fox sports 2", "foxsports 2"] },
    { dial: 108, nombre: "Fox Sports 3", category: "Deporte", tvgId: "FoxSports3.ar", aliases: ["fox sports 3", "foxsports 3"] },
    { dial: 109, nombre: "Dsports", category: "Deporte", tvgId: "DSports.ar", aliases: ["dsports", "directv sports"] },
    { dial: 110, nombre: "Dsports 2", category: "Deporte", tvgId: "DSports2.ar", aliases: ["dsports 2", "directv sports 2"] },
    { dial: 111, nombre: "NBA - Tv", category: "Deporte", tvgId: "NBATV.ar", aliases: ["nba tv", "nba - tv"] },
    { dial: 112, nombre: "Discovery Turbo", category: "Deporte", tvgId: "DiscoveryTurbo.ar", aliases: ["discovery turbo"] },
    { dial: 113, nombre: "PX Sports", category: "Deporte", tvgId: "PXSports.ar", aliases: ["px sports"] },
    { dial: 115, nombre: "America Sports", category: "Deporte", tvgId: "AmericaSports.ar", aliases: ["america sports", "américa sports"] },
    { dial: 116, nombre: "Eventos HD", category: "Deporte", tvgId: "EventosHD.ar", aliases: ["eventos hd"] },
    { dial: 117, nombre: "Eventos 2 HD", category: "Deporte", tvgId: "Eventos2HD.ar", aliases: ["eventos 2"] },
    { dial: 118, nombre: "Flow Sport", category: "Deporte", tvgId: "FlowSport.ar", aliases: ["flow sport"] },
    { dial: 119, nombre: "Flow Sport 2", category: "Deporte", tvgId: "FlowSport2.ar", aliases: ["flow sport 2"] },
    { dial: 122, nombre: "Pack Futbol Flow", category: "Deporte", tvgId: "PackFutbol.ar", aliases: ["pack futbol", "pack fútbol"] },
    { dial: 123, nombre: "ESPN Premium", category: "Deporte", tvgId: "ESPNPremium.ar", aliases: ["espn premium"] },
    { dial: 124, nombre: "TNT Sports", category: "Deporte", tvgId: "TNTSports.ar", aliases: ["tnt sports"] },
    { dial: 125, nombre: "PPV Futbol Premium", category: "Deporte", tvgId: "PPVFutbol.ar", aliases: ["ppv futbol", "ppv fútbol"] },
    { dial: 602, nombre: "Eventos 3 HD", category: "Deporte", tvgId: "Eventos3HD.ar", aliases: ["eventos 3"] },

    // Infantiles
    { dial: 200, nombre: "PAKA-PAKA", category: "Infantiles", tvgId: "PakaPaka.ar", aliases: ["paka-paka", "pakapaka", "paka paka"] },
    { dial: 201, nombre: "Disney Channel", category: "Infantiles", tvgId: "DisneyChannel.ar", aliases: ["disney channel"] },
    { dial: 202, nombre: "Nickelodeon", category: "Infantiles", tvgId: "Nickelodeon.ar", aliases: ["nickelodeon"] },
    { dial: 203, nombre: "Cartoon Network", category: "Infantiles", tvgId: "CartoonNetwork.ar", aliases: ["cartoon network"] },
    { dial: 204, nombre: "DreamWorks", category: "Infantiles", tvgId: "DreamWorks.ar", aliases: ["dreamworks"] },
    { dial: 205, nombre: "Discovery Kids", category: "Infantiles", tvgId: "DiscoveryKids.ar", aliases: ["discovery kids"] },
    { dial: 206, nombre: "Cartoonito", category: "Infantiles", tvgId: "Cartoonito.ar", aliases: ["cartoonito"] },
    { dial: 207, nombre: "Disney Jr", category: "Infantiles", tvgId: "DisneyJr.ar", aliases: ["disney jr", "disney junior"] },
    { dial: 208, nombre: "Baby TV", category: "Infantiles", tvgId: "BabyTV.ar", aliases: ["baby tv"] },
    { dial: 209, nombre: "Tooncast", category: "Infantiles", tvgId: "Tooncast.ar", aliases: ["tooncast"] },
    { dial: 210, nombre: "Nick Jrs", category: "Infantiles", tvgId: "NickJr.ar", aliases: ["nick jr", "nick jrs"] },
    { dial: 211, nombre: "Plim Plim", category: "Infantiles", tvgId: "PlimPlim.ar", aliases: ["plim plim"] },

    // Cine & Series
    { dial: 250, nombre: "HBO Este", category: "Cine & Series", tvgId: "HBO.ar", aliases: ["hbo este", "hbo hd", "hbo"] },
    { dial: 251, nombre: "HBO 2", category: "Cine & Series", tvgId: "HBO2.ar", aliases: ["hbo 2", "hbo2"] },
    { dial: 252, nombre: "HBO Plus Este", category: "Cine & Series", tvgId: "HBOPlus.ar", aliases: ["hbo plus"] },
    { dial: 254, nombre: "HBO Mundi", category: "Cine & Series", tvgId: "HBOMundi.ar", aliases: ["hbo mundi"] },
    { dial: 255, nombre: "HBO Pop", category: "Cine & Series", tvgId: "HBOPop.ar", aliases: ["hbo pop"] },
    { dial: 256, nombre: "HBO Extreme", category: "Cine & Series", tvgId: "HBOExtreme.ar", aliases: ["hbo extreme"] },
    { dial: 258, nombre: "HBO Family Este", category: "Cine & Series", tvgId: "HBOFamily.ar", aliases: ["hbo family"] },
    { dial: 259, nombre: "HBO Signature", category: "Cine & Series", tvgId: "HBOSignature.ar", aliases: ["hbo signature"] },
    { dial: 260, nombre: "Universal Premiere", category: "Cine & Series", tvgId: "UniversalPremiere.ar", aliases: ["universal premiere"] },
    { dial: 261, nombre: "Universal Cinema", category: "Cine & Series", tvgId: "UniversalCinema.ar", aliases: ["universal cinema"] },
    { dial: 262, nombre: "Universal Comedy", category: "Cine & Series", tvgId: "UniversalComedy.ar", aliases: ["universal comedy"] },
    { dial: 263, nombre: "Universal Crime", category: "Cine & Series", tvgId: "UniversalCrime.ar", aliases: ["universal crime"] },
    { dial: 264, nombre: "Universal Reality", category: "Cine & Series", tvgId: "UniversalReality.ar", aliases: ["universal reality"] },
    { dial: 300, nombre: "Cine AR", category: "Cine & Series", tvgId: "CineAR.ar", aliases: ["cine ar", "cine.ar", "incaa"] },
    { dial: 301, nombre: "Cinemax", category: "Cine & Series", tvgId: "Cinemax.ar", aliases: ["cinemax"] },
    { dial: 303, nombre: "Volver", category: "Cine & Series", tvgId: "Volver.ar", aliases: ["volver"] },
    { dial: 304, nombre: "Space", category: "Cine & Series", tvgId: "Space.ar", aliases: ["space"] },
    { dial: 305, nombre: "Cinecanal", category: "Cine & Series", tvgId: "Cinecanal.ar", aliases: ["cinecanal"] },
    { dial: 306, nombre: "TNT", category: "Cine & Series", tvgId: "TNT.ar", aliases: ["tnt"] },
    { dial: 307, nombre: "TNT Series", category: "Cine & Series", tvgId: "TNTSeries.ar", aliases: ["tnt series"] },
    { dial: 308, nombre: "FX", category: "Cine & Series", tvgId: "FX.ar", aliases: ["fx"] },
    { dial: 309, nombre: "STAR Channel", category: "Cine & Series", tvgId: "StarChannel.ar", aliases: ["star channel"] },
    { dial: 310, nombre: "Sony", category: "Cine & Series", tvgId: "SonyChannel.ar", aliases: ["sony channel", "sony"] },
    { dial: 311, nombre: "Warner Channel", category: "Cine & Series", tvgId: "WarnerChannel.ar", aliases: ["warner channel", "warner"] },
    { dial: 312, nombre: "Universal Channel", category: "Cine & Series", tvgId: "UniversalTV.ar", aliases: ["universal channel", "universal tv"] },
    { dial: 313, nombre: "AXN", category: "Cine & Series", tvgId: "AXN.ar", aliases: ["axn"] },
    { dial: 314, nombre: "Studio Universal", category: "Cine & Series", tvgId: "StudioUniversal.ar", aliases: ["studio universal"] },
    { dial: 315, nombre: "A&E Mundo", category: "Cine & Series", tvgId: "AAndE.ar", aliases: ["a&e", "a&e mundo"] },
    { dial: 316, nombre: "Europa Europa", category: "Cine & Series", tvgId: "EuropaEuropa.ar", aliases: ["europa europa"] },
    { dial: 317, nombre: "USA", category: "Cine & Series", tvgId: "USA.ar", aliases: ["usa network", "usa"] },
    { dial: 318, nombre: "TCM", category: "Cine & Series", tvgId: "TCM.ar", aliases: ["tcm"] },
    { dial: 319, nombre: "AMC", category: "Cine & Series", tvgId: "AMC.ar", aliases: ["amc"] },
    { dial: 321, nombre: "A3 Series", category: "Cine & Series", tvgId: "A3Series.ar", aliases: ["a3 series", "atreseries"] },
    { dial: 322, nombre: "Golden", category: "Cine & Series", tvgId: "Golden.ar", aliases: ["golden"] },
    { dial: 323, nombre: "Sony Movies", category: "Cine & Series", tvgId: "SonyMovies.ar", aliases: ["sony movies"] },
    { dial: 324, nombre: "Eurochannel", category: "Cine & Series", tvgId: "Eurochannel.ar", aliases: ["eurochannel"] },
    { dial: 325, nombre: "ID Investigacion Discovery", category: "Cine & Series", tvgId: "ID.ar", aliases: ["investigacion discovery", "id investigacion"] },
    { dial: 326, nombre: "Comedy Central", category: "Cine & Series", tvgId: "ComedyCentral.ar", aliases: ["comedy central"] },
    { dial: 327, nombre: "Paramount", category: "Cine & Series", tvgId: "Paramount.ar", aliases: ["paramount"] },
    { dial: 328, nombre: "A3 Cine", category: "Cine & Series", tvgId: "A3Cine.ar", aliases: ["a3 cine", "atrescine"] },
    { dial: 329, nombre: "DHE", category: "Cine & Series", tvgId: "DHE.ar", aliases: ["dhe"] },
    { dial: 330, nombre: "Pasiones", category: "Cine & Series", tvgId: "Pasiones.ar", aliases: ["pasiones"] },
    { dial: 331, nombre: "Telemundo", category: "Cine & Series", tvgId: "Telemundo.ar", aliases: ["telemundo"] },
    { dial: 332, nombre: "TNT Novelas", category: "Cine & Series", tvgId: "TNTNovelas.ar", aliases: ["tnt novelas"] },
    { dial: 333, nombre: "Tlnovelas", category: "Cine & Series", tvgId: "Tlnovelas.ar", aliases: ["tlnovelas"] },
    { dial: 335, nombre: "Adult Swim", category: "Cine & Series", tvgId: "AdultSwim.ar", aliases: ["adult swim"] },
    { dial: 400, nombre: "Lifetime", category: "Cine & Series", tvgId: "Lifetime.ar", aliases: ["lifetime"] },

    // Estilo de vida
    { dial: 401, nombre: "El Gourmet", category: "Estilo de vida", tvgId: "ElGourmet.ar", aliases: ["el gourmet", "gourmet"] },
    { dial: 403, nombre: "Food Networks", category: "Estilo de vida", tvgId: "FoodNetwork.ar", aliases: ["food network"] },
    { dial: 404, nombre: "E! Entertainment Television", category: "Estilo de vida", tvgId: "E.ar", aliases: ["e! entertainment", "e!"] },
    { dial: 405, nombre: "Discovery Home & Health", category: "Estilo de vida", tvgId: "HomeAndHealth.ar", aliases: ["home & health", "home and health"] },
    { dial: 406, nombre: "Maschic", category: "Estilo de vida", tvgId: "MasChic.ar", aliases: ["maschic", "mas chic", "más chic"] },
    { dial: 407, nombre: "TLC", category: "Estilo de vida", tvgId: "TLC.ar", aliases: ["tlc"] },
    { dial: 408, nombre: "HGTV", category: "Estilo de vida", tvgId: "HGTV.ar", aliases: ["hgtv"] },
    { dial: 409, nombre: "Hola TV", category: "Estilo de vida", tvgId: "HolaTV.ar", aliases: ["hola tv"] },
    { dial: 460, nombre: "Discovery World HD", category: "Estilo de vida", tvgId: "DiscoveryWorld.ar", aliases: ["discovery world"] },

    // Variedades
    { dial: 420, nombre: "Canal Rural", category: "Variedades", tvgId: "CanalRural.ar", aliases: ["canal rural"] },
    { dial: 422, nombre: "Sun Channel", category: "Variedades", tvgId: "SunChannel.ar", aliases: ["sun channel"] },
    { dial: 423, nombre: "Telemax", category: "Variedades", tvgId: "Telemax.ar", aliases: ["telemax"] },
    { dial: 424, nombre: "Senal Maria", category: "Variedades", tvgId: "SenalMaria.ar", aliases: ["senal maria", "señal maria", "señal maría"] },
    { dial: 425, nombre: "Canal 21", category: "Variedades", tvgId: "Canal21.ar", aliases: ["canal 21", "orbe 21"] },
    { dial: 426, nombre: "EWTN", category: "Variedades", tvgId: "EWTN.ar", aliases: ["ewtn"] },
    { dial: 427, nombre: "Canal Luz", category: "Variedades", tvgId: "CanalLuz.ar", aliases: ["canal luz"] },
    { dial: 428, nombre: "WOBI", category: "Variedades", tvgId: "WOBI.ar", aliases: ["wobi"] },
    { dial: 429, nombre: "Chacra TV", category: "Variedades", tvgId: "ChacraTV.ar", aliases: ["chacra tv"] },
    { dial: 573, nombre: "Argentinisima", category: "Variedades", tvgId: "Argentinisima.ar", aliases: ["argentinisima", "argentinísima"] },

    // Documentales
    { dial: 450, nombre: "National Geographic", category: "Documentales", tvgId: "NatGeo.ar", aliases: ["national geographic", "nat geo", "natgeo"] },
    { dial: 451, nombre: "Discovery Channel", category: "Documentales", tvgId: "DiscoveryChannel.ar", aliases: ["discovery channel"] },
    { dial: 452, nombre: "Animal Planet", category: "Documentales", tvgId: "AnimalPlanet.ar", aliases: ["animal planet"] },
    { dial: 453, nombre: "Discovery Theater HD", category: "Documentales", tvgId: "DiscoveryTheater.ar", aliases: ["discovery theater"] },
    { dial: 454, nombre: "History Channel", category: "Documentales", tvgId: "History.ar", aliases: ["history channel", "history"] },
    { dial: 456, nombre: "Canal a", category: "Documentales", tvgId: "CanalA.ar", aliases: ["canal a", "canal (a)"] },
    { dial: 457, nombre: "Film & Arts", category: "Documentales", tvgId: "FilmAndArts.ar", aliases: ["film & arts", "film and arts"] },
    { dial: 458, nombre: "History 2", category: "Documentales", tvgId: "History2.ar", aliases: ["history 2", "h2"] },
    { dial: 462, nombre: "Discovery Science", category: "Documentales", tvgId: "DiscoveryScience.ar", aliases: ["discovery science"] },

    // Música & Gaming
    { dial: 501, nombre: "Quiero... Musica en mi Idioma", category: "Música", tvgId: "QuieroMusica.ar", aliases: ["quiero musica", "quiero música", "quiero..."] },
    { dial: 502, nombre: "Vorterix", category: "Música", tvgId: "Vorterix.ar", aliases: ["vorterix"] },
    { dial: 503, nombre: "Allegro", category: "Música", tvgId: "Allegro.ar", aliases: ["allegro"] },
    { dial: 505, nombre: "HTV", category: "Música", tvgId: "HTV.ar", aliases: ["htv"] },
    { dial: 507, nombre: "CM Musical", category: "Música", tvgId: "CM.ar", aliases: ["cm musical", "canal de la musica"] },
    { dial: 509, nombre: "Nick Music", category: "Música", tvgId: "NickMusic.ar", aliases: ["nick music"] },
    { dial: 601, nombre: "Flow Gaming", category: "Music & Gaming", tvgId: "FlowGaming.ar", aliases: ["flow gaming"] },
    { dial: 605, nombre: "Flow Music", category: "Música", tvgId: "FlowMusic.ar", aliases: ["flow music"] }
];

const EXCLUIR_REGEX = /\b(adult|adulto|xxx|playboy|venus|sextreme|hot pack|app audio|radio|rai|tv chile|tv5|antena 3|telesur|bbc|fox news|al jazeera|deutsche welle|tv espana|tv españa|tv galicia|estrellas|arirang|ucl|france 24|new brasil|d news)\b/i;

function obtenerModo() {
    const arg = (process.argv[2] || process.env.MODO || 'todo').toLowerCase().trim();
    if (['canales', 'canal', 'tv'].includes(arg)) return 'canales';
    if (['peliculas', 'pelicula', 'movies', 'vod'].includes(arg)) return 'peliculas';
    if (['todo', 'all', 'ambos'].includes(arg)) return 'todo';

    console.error(`❌ Modo no válido: "${arg}". Usá: canales | peliculas | todo`);
    process.exit(1);
}

function extraerAtributo(extinf, attr) {
    const match = extinf.match(new RegExp(`${attr}="([^"]*)"`, 'i'));
    return match ? match[1].trim() : '';
}

function normalizarTexto(texto) {
    return texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/^(\[?ar\]?|\(?ar\)?|ar\s*[:|\-|•]|arg\s*[:|\-|•])\s*/i, '')
        .replace(/\b(hd|fhd|uhd|4k|sd|1080p|720p|arg|argentina)\b/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function buscarEnGrillaArgentina(nombreCrudo, grupoCrudo) {
    const textoCompleto = `${grupoCrudo} ${nombreCrudo}`;
    if (EXCLUIR_REGEX.test(textoCompleto)) return null;

    const nombreLimpio = normalizarTexto(nombreCrudo);
    const grupoMin = grupoCrudo.toLowerCase();

    if (/\b(mx|mexico|méxico|col|colombia|chi|chile|per|peru|perú|br|brasil|usa|esp|españa|ecu|ven)\b/i.test(textoCompleto)) {
        return null;
    }

    for (const item of GRILLA_ARGENTINA) {
        for (const alias of item.aliases) {
            const aliasNorm = normalizarTexto(alias);
            if (nombreLimpio === aliasNorm || nombreLimpio.startsWith(`${aliasNorm} `) || nombreLimpio.endsWith(` ${aliasNorm}`)) {
                return item;
            }
        }
    }

    if (/\b(argentina|arg)\b|^ar\s*[:|\-]/i.test(grupoMin)) {
        return {
            dial: 999,
            nombre: nombreCrudo.replace(/^(\[?ar\]?|ar\s*[:|\-])\s*/i, '').trim(),
            category: "Interés general",
            tvgId: `${nombreLimpio.replace(/[^a-z0-9]/gi, '')}.ar`
        };
    }

    return null;
}

function construirM3U(canales) {
    let salida = '#EXTM3U\n';
    for (const ch of canales) {
        salida += `#EXTINF:-1 tvg-id="${ch['tvg-id']}" tvg-name="${ch.name}" tvg-logo="${ch.logo}" group-title="${ch.category}",${ch.name}\n`;
        salida += `${ch.url}\n`;
    }
    return salida;
}

async function subirAJsonBin(payloadCanales) {
    if (!JSONBIN_BIN_ID || !JSONBIN_API_KEY) {
        console.log("ℹ️ JSONBIN_BIN_ID o JSONBIN_MASTER_KEY no configurados; se omitió el envío a JSONBin.");
        return;
    }

    const urlBin = `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`;
    console.log(`☁️ Subiendo ${payloadCanales.channels.length} canales a JSONBin (${JSONBIN_BIN_ID})...`);

    const resp = await axios.put(urlBin, payloadCanales, {
        timeout: 30000,
        headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': JSONBIN_API_KEY
        }
    });

    console.log(`✅ JSONBin actualizado con éxito (HTTP ${resp.status}).`);
}

async function ejecutarSincronizacion() {
    const modo = obtenerModo();
    const procesarCanales = modo === 'canales' || modo === 'todo';
    const procesarPeliculas = modo === 'peliculas' || modo === 'todo';

    console.log(`⚙️ Modo seleccionado: ${modo.toUpperCase()}`);
    console.log("📥 Descargando lista IPTV...");

    try {
        const respuesta = await axios.get(IPTV_URL, {
            timeout: 30000,
            headers: { 'User-Agent': 'VLC/3.0.16' }
        });

        const lineas = respuesta.data.split(/\r?\n/);
        const canalesMap = new Map();
        const movies = [];
        const peliculasVistas = new Set();

        for (let i = 0; i < lineas.length; i++) {
            const linea = lineas[i].trim();
            if (!linea.startsWith('#EXTINF:')) continue;

            const urlVideo = (i + 1 < lineas.length) ? lineas[i + 1].trim() : '';
            if (!urlVideo.startsWith('http')) continue;

            const grupo = extraerAtributo(linea, 'group-title') || 'General';
            const grupoMin = grupo.toLowerCase();
            const logoRaw = extraerAtributo(linea, 'tvg-logo');
            const partes = linea.split(',');
            const nombreCrudo = partes.slice(1).join(',').trim() || 'Sin Nombre';
            const nombreMin = nombreCrudo.toLowerCase();

            // 1. PELÍCULAS 2025 / 2026
            if (procesarPeliculas && urlVideo.includes('/movie/')) {
                if (
                    grupoMin.includes('en vivo') || grupoMin.includes('live') ||
                    grupoMin.includes('tv') || grupoMin.includes('canales') ||
                    grupoMin.includes('deportes') || grupoMin.includes('sport') ||
                    grupoMin.includes('serie') || grupoMin.includes('temporada')
                ) {
                    continue;
                }

                const es2025_2026 =
                    nombreCrudo.includes('2025') || nombreCrudo.includes('2026') ||
                    grupo.includes('2025') || grupo.includes('2026');

                if (!es2025_2026) continue;
                if (regexFormatoSerie.test(nombreCrudo) || nombreMin.includes('vs') || nombreMin.includes(' partido ')) {
                    continue;
                }

                if (!peliculasVistas.has(nombreMin)) {
                    peliculasVistas.add(nombreMin);
                    movies.push({
                        name: nombreCrudo,
                        category: grupo,
                        logo: logoRaw || 'https://via.placeholder.com/300x450?text=Sin+Poster',
                        url: urlVideo,
                        type: 'movie'
                    });
                }
                continue;
            }

            if (urlVideo.includes('/movie/') || urlVideo.includes('/series/')) continue;

            // 2. CANALES ARGENTINOS
            if (procesarCanales) {
                const matchGrilla = buscarEnGrillaArgentina(nombreCrudo, grupo);
                if (!matchGrilla) continue;

                const esHD = /\b(hd|fhd|1080)\b/i.test(nombreCrudo);
                const clave = `${matchGrilla.dial}_${matchGrilla.nombre}`;

                if (!canalesMap.has(clave) || (esHD && !canalesMap.get(clave)._esHD)) {
                    canalesMap.set(clave, {
                        _dial: matchGrilla.dial,
                        _esHD: esHD,
                        name: esHD && !matchGrilla.nombre.includes('HD') ? `${matchGrilla.nombre} HD` : matchGrilla.nombre,
                        category: matchGrilla.category,
                        logo: logoRaw || 'https://via.placeholder.com/300x450?text=Sin+Logo',
                        url: urlVideo,
                        'tvg-id': matchGrilla.tvgId
                    });
                }
            }
        }

        if (procesarCanales) {
            const channels = Array.from(canalesMap.values())
                .sort((a, b) => a._dial - b._dial)
                .map(({ _dial, _esHD, ...canalLimpio }) => canalLimpio);

            const payloadCanales = { channels };

            fs.writeFileSync(ARCHIVO_CANALES_JSON, JSON.stringify(payloadCanales, null, 2), 'utf-8');
            fs.writeFileSync(ARCHIVO_M3U, construirM3U(channels), 'utf-8');

            console.log(`✅ Canales (${channels.length}) -> ${ARCHIVO_CANALES_JSON}`);
            console.log(`✅ M3U (${channels.length}) -> ${ARCHIVO_M3U}`);

            await subirAJsonBin(payloadCanales);
        }

        if (procesarPeliculas) {
            fs.writeFileSync(ARCHIVO_PELICULAS_JSON, JSON.stringify({ movies }, null, 2), 'utf-8');
            console.log(`🎬 Películas 2025/2026 (${movies.length}) -> ${ARCHIVO_PELICULAS_JSON}`);
        }

        process.exit(0);
    } catch (error) {
        console.error("❌ Error durante la sincronización:", error.message);
        process.exit(1);
    }
}

ejecutarSincronizacion();
