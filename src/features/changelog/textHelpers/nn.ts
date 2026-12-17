import { VersionEntry } from './types';

export const ABOUT_VERSIONS_NN =
    'FINT Flyt er under kontinuerleg utvikling. Vi legg fortløpande til ny funksjonalitet og forbetrar brukaropplevinga basert på tilbakemeldingar frå brukarane. Denne sida skildrar større endringar og feilrettingar i Flyt.';

export const VERSION_DATA_NN: VersionEntry[] = [
    {
        heading: 'Desember 2026',
        updates: [
            {
                title: 'Fleire val i verdikonverteringar.',
                text: 'Du kan no konvertere til alle ressursane og kodeverka som finst i arkivskjemaet. Vel ein verdi frå lista, skriv ein eigendefinert verdi eller bruk «Set saman referanse med ID» der det er tilgjengeleg. Vel «Tekst» for å skrive fritekst direkte. «Mediatype» kan veljast som frå-type når til-typen er «Filformat».',
            },
            {
                title: 'Fleire verdikonverteringar i oversikta.',
                text: 'Oversikta viser no 50 verdikonverteringar som standard. Vel «Last inn meir» for å hente fleire treff og leggje dei til i lista. Du kan velje kor mange som blir henta om gongen under tabellen.',
            },
            {
                title: 'Oppdatert integrasjonsoversikt.',
                text: 'Du kan no filtrere på éin eller fleire kjeldeapplikasjonar og på status. Du kan fjerne filtrera enkeltvis eller samla rett over tabellen. Aktive integrasjonar blir viste først. Innanfor kvar status blir lista sortert alfabetisk etter kjeldeapplikasjon og integrasjonsnamn. Oversikta viser 25 integrasjonar som standard. Vel «Last inn meir» for å sjå fleire treff.',
            },
            {
                title: 'Tydelegare feilmeldingar.',
                text: 'Flyt viser no ei feilmelding når du opprettar ein integrasjon, lagrar ei verdikonvertering eller brukartilgangar, eller prøver ein instans på nytt, og handlinga feilar. Tidlegare skjedde det ingenting. Når Flyt får ei forklaring på feilen, blir ho vist i meldinga.',
            },
        ],
    },
    {
        heading: 'November 2026',
        updates: [
            {
                title: 'Nytt felt for avskrivingsmåte:',
                text: 'Du kan no velje avskrivingsmåte i konfigurasjonsskjemaet.',
            },
            {
                title: 'Kommentar ved manuell statussetjing.',
                text: 'Du kan no leggje til ein valfri kommentar når du set status manuelt på ein instans. Vel «Vis kommentar» ved statusen i instansoversikta eller i kolonnen «Kommentar» i historikken.',
            },
        ],
    },
    {
        heading: 'Oktober 2026',
        updates: [
            {
                title: 'Sett sammen referansar med ID:',
                text: 'I konfigurasjonsskjemaet kan du no velja referanse med ID for nokre felt. Da set du selv identifikator-type og verdi, og ser ein forhåndsvisning av adressa før du lagrar. Når du vel ei ferdig verdi frå lista, vert den same informasjonen vist slik at det er lettare å sjå kva som er valt.',
            },
            {
                title: 'Enklare å sette inn verdiar i fritekstfelt:',
                text: 'I felt der du skriv egen tekst eller trek inn metadata, er det no meir oversiktleg å leggja til og redigera verdiar.',
            },
            {
                title: 'Oppdatert utforming i konfigurasjonsskjemaet:',
                text: 'Felta i konfigurasjonsskjemaet følgjer no same design som resten av Flyt. Skjemaet er meir konsistent å bruke, hjelpetekstar er lettare å finne, og den universelle utforminga er forbetra.',
            },
        ],
    },
    {
        heading: 'September 2026',
        updates: [
            {
                title: 'Betre tilbakemelding ved massehandling i instansoversikta:',
                text: 'Når du køyrer fleire instansar på nytt samstundes, får du no ei tydeleg melding om at instansane er sende til ny handsaming. Det kan ta litt tid før statusen blir oppdatert i oversikta, òg etter at du lastar sida på nytt.',
            },
            {
                title: 'Forbetra scrolling i konfigurasjonsskjema:',
                text: 'Scrolling i konfigurasjonsskjemaet er no forbetra, slik at det er enklare å navigere mellom ulike delar av skjemaet.',
            },
            {
                title: 'Antall hendingar i instansoversikta:',
                text: 'Antall hendingar som passar filtrene vert no vist over tabellen.',
            },
            {
                title: 'Redigere verdikonverteringar:',
                text: 'Det er no mogleg å redigere ei eksisterande verdikonvertering direkte frå handlingar i tabellen.',
            },
            {
                title: 'Slette verdikonverteringar:',
                text: 'Verdikonverteringar kan no slettast frå handlingar i tabellen.',
            },
            {
                title: 'Sortering av verdikonverteringar:',
                text: 'Tabellen for verdikonvertering kan no sorterast ved å klikka på kolonneoverskrifter (ID, visningsnamn, frå-type, til-type, kjeldeapplikasjon, opprettet og sist endra).',
            },
            {
                title: 'Opprettet og sist endra for verdikonverteringar:',
                text: 'Tabellen for verdikonvertering viser no når kvar verdikonvertering vart oppretta og sist endra.',
            },
        ],
    },
    {
        heading: 'August 2026',
        updates: [
            {
                title: 'Forbetra vising av feilmeldingar på instansar:',
                text: 'Når du opnar ei feilmelding på ei instanshending, vert teksten no tydelegare. Forklaringa og sjølve feildetaljane er skilde, slik at det er enklare å lese kva som gjekk gale.',
            },
            {
                title: 'Informasjon når eldre feilmeldingar ikkje lenger finst:',
                text: 'Feilmeldingar på hendingar eldre enn 60 dagar kan ikkje lenger visast. Du får no ei forklaring om kvifor meldinga manglar, medan hendinga framleis vert vist i lista.',
            }
        ],
    },
    {
        heading: 'Juli 2026',
        updates: [
            {
                title: 'Betre oversikt i konfigurasjonsskjemaet:',
                text: 'Lista over metadata og verdikonverteringar kan no skjulast og visast etter behov. I tillegg er det gjort fleire mindre forbetringar i design og brukaroppleving.',
            },
            {
                title: 'Enklare å finne verdikonverteringar:',
                text: 'Verdikonverteringar blir no viste i alfabetisk rekkjefølgje.',
            },
        ],
    },
    {
        heading: 'Mai 2026',
        updates: [
            {
                title: 'Tydlegare feilmeldingar i konfigurasjonsoppsett:',
                text: 'Feilmeldingane ved lagring av ein konfigurasjon er forbetra. Det kjem no tydelegare fram kva felt som inneheld feil, og om det skuldast utdaterte referansar.',
            },
            {
                title: 'Betre tilbakemelding ved lagring av konfigurasjon:',
                text: 'Skjemaet viser no tydeleg når lagring er i gang, og gir klar beskjed om lagringa var vellukka eller ikkje.',
            },
            {
                title: 'Forbetra design for versjonar og utkast:',
                text: 'Tabellane for versjonar og utkast er forenkla. Aktiv versjon er tydeleg markert, og ID-kolonnen er fjerna. ID finst framleis i menyen for kvar konfigurasjon.',
            },
            {
                title: 'Støtte for sletting av utkast:',
                text: 'Det er no mogleg å slette utkast av konfigurasjonar.',
            },
        ],
    },
    {
        heading: 'Februar 2026',
        updates: [
            {
                title: 'Ny verktøylinje over instanstabellen:',
                text: 'Filteret er no flytta til ei verktøylinje saman med fleire nye funksjonar. Aktive filter blir viste tydeleg, og dei kan fjernast enkeltvis.',
            },
            {
                title: 'Handsaming av fleire instansar samtidig:',
                text: 'Det er no mogleg å velje fleire instansar i tabellen og handsame dei samla. Førebels er det berre støtte for å køyre dei på nytt, og berre instansar som er kvalifiserte for dette vil bli påverka av handlinga.',
            },
            {
                title: 'Vising av fleire instansar:',
                text: 'Det er no mogleg å velje at tabellen skal vise opptil 1000 instansar i ei vising.',
            },
            {
                text: 'Kjeldeapplikasjonar blir no henta og filtrerte basert på tilgjenge og brukartilgang.',
            },
            {
                text: '‘Versjonar’-sida heiter no ‘Endringslogg’.',
            },
        ],
    },
    {
        heading: 'Januar 2026',
        updates: [
            {
                title: 'Visuelle endringar:',
                text: 'Fleire rammer rundt tabellar og element er fjerna, og fargebruken er justert for betre samsvar med Novari-profilen.',
            },
            {
                title: 'Dashboard:',
                text: 'Nytt design og optimalisert datainnhenting for raskare innlasting.',
            },
            {
                title: 'Yting i tabellar:',
                text: 'Tabellar lastar no merkbart raskare med redusert ventetid før vising.',
            },
            {
                title: 'Designendringar i tabellane:',
                text: 'Ny lastingsindikator gjer at tabellen blir vist før all data er ferdig innlasta.',
            },
            {
                title: 'Filtrering i instans-tabellen:',
                text: 'Sidepanelet er erstatta av ein modal. Filterknappen viser no talet på aktive filter.',
            },
            {
                title: 'Konfigurasjonssida:',
                text: 'Små visuelle justeringar for eit meir heilskapleg uttrykk.',
            },
            {
                title: 'Layout:',
                text: 'Alle sider følgjer no ein einskapleg layout for konsekvent plassering av element.',
            },
            {
                title: 'Kommentarar i konfigurasjonsversjonstabellar:',
                text: 'Lange kommentarar blir trunkerte med ellipsis for å hindre layoutfeil som skjulte handlingsknappen.',
            },
        ],
    },
    {
        heading: 'Desember 2025',
        updates: [
            {
                text: 'Omskriving av pakkar og oppdatering av versjonar.',
            },
        ],
    },
    {
        heading: 'Oktober 2025',
        updates: [
            {
                text: 'Du kan no sjå kven som har gjort endringar i konfigurasjonar, og når dei vart gjort.',
            },
        ],
    },
    {
        heading: 'Juni 2025',
        updates: [
            {
                text: 'Skjemaet for å opprette ein ny integrasjon er no oppdatert slik at ein ikkje lenger kan velja ein integrasjon frå ei kjelde som allereie finst. Integrasjonen vil vera synleg i nedtrekksfeltet, men ikkje mogleg å velja.',
            },
            {
                text: 'I tillegg er det same skjemaet no forbetra med ei rekkje små endringar for å gjera det meir brukarvennleg.',
            },
        ],
    },
    {
        heading: 'Mai 2025',
        updates: [
            { text: 'Det er no mogleg å logge ut frå FLYT via ein knapp i menyen.' },
            { text: 'Små designforbetringar på menyen.' },
            { text: 'Opprydding av versjonsloggar på ulike språk' },
        ],
    },
    {
        heading: 'April 2025',
        updates: [
            { text: 'Støtte for filtrering i instansoversikta' },
            { text: 'Lagt til fleire detaljar i dashbordet for ulike statusar på instansar' },
        ],
    },
    {
        heading: 'Februar 2025',
        updates: [
            { text: 'Konverter til nytt Novari-tema' },
            { text: 'Flytta rullefelt til vindauge, set fokus' },
        ],
    },
    {
        heading: 'Oktober 2024',
        updates: [
            { text: 'Støtte for VIGO OT' },
            { text: 'Lagt til betre og meir presis feilhandsaming' },
        ],
    },
    {
        heading: 'September 2024',
        updates: [
            { text: 'Sletting av mellomlagra instansar' },
            { text: 'Lagt til tilgangsstyring på kjeldeapplikasjon' },
        ],
    },
    {
        heading: 'August 2024',
        updates: [{ text: 'Lagt til manuell handsaming av instansar' }],
    },
    {
        heading: 'April 2024',
        updates: [
            {
                title: '10.4:',
                text: 'Ny verdikonvertering krev unikt namn for å gjera dei enklare å bruka i konfigurasjonar',
            },
        ],
    },
    {
        heading: 'Februar 2024',
        updates: [
            {
                title: '3.2:',
                text: 'Navneendring i konfigurasjonsoppsett, "dynamisk verdi" heiter nå "eigendefinert verdi"',
            },
        ],
    },
    {
        heading: 'Januar 2024',
        updates: [
            {
                title: '20.1:',
                text: 'Lagt til moglegheit for å velja å visa fleire instansar og integrasjonar per side i tabellane',
            },
            {
                title: '11.1:',
                text: 'Fjerna menyvalet for "NY" og oppretta knapp for ny integrasjon på integrasjonssidaa',
            },
            {
                title: '5.1:',
                text: 'Oppdatert/nytt design på sidene for ny integrasjon og konfigurasjonsoppsett, språkval på menybar',
            },
            {
                title: '5.1:',
                text: 'Nytt utseende på Dashbordet - Innhald frå supportsida ligg no her',
            },
        ],
    },
    {
        heading: 'Desember 2023',
        updates: [
            { title: '27.12:', text: 'Lagt til støtte for engelsk språk i Flyt' },
            { title: '12.12:', text: 'Nytt design av integrasjonsoversikta' },
            { title: '11.12:', text: 'Lagt til støtte for nynorsk språk i Flyt' },
            {
                title: '8.12:',
                text: 'Forbetra visning av verdikonvertering med fleire verdiar. Nytt design av instanssida der all informasjon er samla på éi flate.',
            },
            {
                title: '1.12:',
                text: 'La til ny side med visning av versjonar og kva som er nytt i Flyt',
            },
        ],
    },
    {
        heading: 'November 2023',
        updates: [
            {
                title: '30.11:',
                text: 'Nytt design av vertikonverteringsida og oppdaterte feilmeldingar for instans som feila ved innsending',
            },
            { title: '27.11:', text: 'Nytt design av supportsida' },
            {
                title: '23.11:',
                text: 'Diverse feilrettingar og noko endring av brukargrensesnittet',
            },
        ],
    },
];
