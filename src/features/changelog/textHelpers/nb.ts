import { VersionEntry } from './types';

export const ABOUT_VERSIONS =
    'FINT Flyt er under kontinuerlig utvikling. Vi legger fortløpende til ny funksjonalitet og forbedrer brukeropplevelsen basert på tilbakemeldinger fra brukerne. Denne siden beskriver større endringer og feilrettinger i Flyt.';

export const VERSION_DATA: VersionEntry[] = [
    {
        heading: 'Desember 2026',
        updates: [
            {
                title: 'Flere valg i verdikonverteringer.',
                text: 'Du kan nå konvertere til alle ressursene og kodeverkene som finnes i arkivskjemaet. Velg en verdi fra listen, skriv en egendefinert verdi eller bruk «Sett sammen referanse med ID» der det er tilgjengelig. Velg «Tekst» for å skrive fritekst direkte. «Mediatype» kan velges som fra-type når til-typen er «Filformat».',
            },
            {
                title: 'Flere verdikonverteringer i oversikten.',
                text: 'Oversikten viser nå 50 verdikonverteringer som standard. Velg «Last inn mer» for å hente flere treff og legge dem til i listen. Du kan velge hvor mange som hentes om gangen under tabellen.',
            },
            {
                title: 'Oppdatert integrasjonsoversikt.',
                text: 'Du kan nå filtrere på én eller flere kildeapplikasjoner og på status. Du kan fjerne filtrene enkeltvis eller samlet rett over tabellen. Aktive integrasjoner vises først. Innenfor hver status sorteres listen alfabetisk etter kildeapplikasjon og integrasjonsnavn. Oversikten viser 25 integrasjoner som standard. Velg «Last inn mer» for å se flere treff.',
            },
            {
                title: 'Tydeligere feilmeldinger.',
                text: 'Flyt viser nå en feilmelding når du oppretter en integrasjon, lagrer en verdikonvertering eller brukertilganger, eller prøver en instans på nytt, og handlingen feiler. Tidligere skjedde det ingenting. Når Flyt får en forklaring på feilen, vises den i meldingen.',
            },
        ],
    },
    {
        heading: 'November 2026',
        updates: [
            {
                title: 'Nytt felt for avskrivningsmåte:',
                text: 'Du kan nå velge avskrivningsmåte i konfigurasjonsskjemaet.',
            },
            {
                title: 'Kommentar ved manuell statussetting.',
                text: 'Du kan nå legge til en valgfri kommentar når du setter status manuelt på en instans. Velg «Vis kommentar» ved statusen i instansoversikten eller i kolonnen «Kommentar» i historikken.',
            },
        ],
    },
    {
        heading: 'Oktober 2026',
        updates: [
            {
                title: 'Sett sammen referanser med ID:',
                text: 'I konfigurasjonsskjemaet kan du nå velge referanse med ID for enkelte felt. Da setter du selv identifikator-type og verdi, og ser en forhåndsvisning av adressen før du lagrer. Når du velger en ferdig verdi fra listen, vises den samme informasjonen slik at det er lettere å se hva som er valgt.',
            },
            {
                title: 'Enklere å sette inn verdier i fritekstfelt:',
                text: 'I felter der du skriver egen tekst eller trekker inn metadata, er det nå mer oversiktlig å legge til og redigere verdier.',
            },
            {
                title: 'Oppdatert utforming i konfigurasjonsskjemaet:',
                text: 'Feltene i konfigurasjonsskjemaet følger nå samme design som resten av Flyt. Skjemaet er mer konsistent å bruke, hjelpetekster er lettere å finne, og den universelle utformingen er forbedret.',
            },
        ],
    },
    {
        heading: 'September 2026',
        updates: [
            {
                title: 'Bedre tilbakemelding ved massehandling i instansoversikten:',
                text: 'Når du kjører flere instanser på nytt samtidig, får du nå en tydelig melding om at instansene er sendt til ny behandling. Det kan ta litt tid før statusen oppdateres i oversikten, også etter at du laster siden på nytt.',
            },
            {
                title: 'Forbedret scrolling i konfigurasjonsskjema:',
                text: 'Scrolling i konfigurasjonsskjemaet er nå forbedret, slik at det er enklere å navigere mellom ulike deler av skjemaet.',
            },
            {
                title: 'Antall hendelser i instansoversikten:',
                text: 'Antall hendelser som matcher filtrene vises nå over tabellen.',
            },
            {
                title: 'Redigere verdikonverteringer:',
                text: 'Det er nå mulig å redigere en eksisterende verdikonvertering direkte fra handlinger i tabellen.',
            },
            {
                title: 'Slette verdikonverteringer:',
                text: 'Verdikonverteringer kan nå slettes fra handlinger i tabellen.',
            },
            {
                title: 'Sortering av verdikonverteringer:',
                text: 'Tabellen for verdikonvertering kan nå sorteres ved å klikke på kolonneoverskrifter (ID, visningsnavn, fra-type, til-type, kildeapplikasjon, opprettet og sist endret).',
            },
            {
                title: 'Opprettet og sist endret for verdikonverteringer:',
                text: 'Tabellen for verdikonvertering viser nå når hver verdikonvertering ble opprettet og sist endret.',
            },
        ],
    },
    {
        heading: 'August 2026',
        updates: [
            {
                title: 'Forbedret visning av feilmeldinger på instanser:',
                text: 'Når du åpner en feilmelding på en instanshendelse, vises teksten nå tydeligere. Den forklarende teksten og selve feildetaljene er skilt, slik at det er enklere å lese hva som gikk galt.',
            },
            {
                title: 'Informasjon når eldre feilmeldinger ikke lenger finnes:',
                text: 'Feilmeldinger på hendelser eldre enn 60 dager kan ikke lenger vises. Du får nå en forklaring om hvorfor meldingen mangler, mens hendelsen fortsatt vises i listen.',
            },
        ],
    },
    {
        heading: 'Juli 2026',
        updates: [
            {
                title: 'Bedre oversikt i konfigurasjonsskjemaet:',
                text: 'Listen over metadata og verdikonverteringer kan nå skjules og vises etter behov. I tillegg er det gjort flere mindre forbedringer i design og brukeropplevelse.',
            },
            {
                title: 'Enklere å finne verdikonverteringer:',
                text: 'Verdikonverteringer vises nå i alfabetisk rekkefølge.',
            },
        ],
    },
    {
        heading: 'Mai 2026',
        updates: [
            {
                title: 'Tydeligere feilmeldinger i konfigurasjonsoppsett:',
                text: 'Feilmeldingene ved lagring av en konfigurasjon er forbedret. Det fremkommer nå tydeligere hvilket felt som inneholder feil, og om det skyldes utdaterte referanser.',
            },
            {
                title: 'Bedre tilbakemelding ved lagring av konfigurasjon:',
                text: 'Skjemaet viser nå tydelig når lagring pågår, og gir klar beskjed om lagringen var vellykket eller ikke.',
            },
            {
                title: 'Forbedret design for versjoner og utkast:',
                text: 'Tabellene for versjoner og utkast er forenklet. Aktiv versjon er tydelig markert, og ID-kolonnen er fjernet. ID finnes fortsatt i menyen for hver konfigurasjon.',
            },
            {
                title: 'Støtte for sletting av utkast:',
                text: 'Det er nå mulig å slette utkast av konfigurasjoner.',
            },
        ],
    },
    {
        heading: 'Februar 2026',
        updates: [
            {
                title: 'Ny verktøylinje over instanstabellen:',
                text: 'Filteret er nå flyttet til en toolbar sammen med flere nye funksjoner. Aktive filtre vises tydelig, og det er mulig å ta dem vekk enkeltvis.',
            },
            {
                title: 'Behandle flere instanser samtidig:',
                text: 'Det er nå mulig å velge flere instanser i tabellen for å behandle dem samlet. Foreløpig er det kun støtte for å kjøre dem på nytt, og bare instanser som kvalifiseres for dette som vil bli påvirket av handlingen.',
            },
            {
                title: 'Visning av flere instanser:',
                text: 'Det er nå mulig å velge at tabellen skal vise opp til 1000 instanser i en visning.',
            },
            {
                text: 'Kildeapplikasjoner hentes og filtreres nå basert på tilgjengelighet og brukertilgang.',
            },
            {
                text: '‘Versjoner’-siden heter nå ‘Endringslogg’.',
            },
        ],
    },
    {
        heading: 'Januar 2026',
        updates: [
            {
                title: 'Visuelle endringer:',
                text: 'Flere rammer rundt tabeller og elementer er fjernet, og fargebruken er justert for bedre samsvar med Novaris profil.',
            },
            {
                title: 'Dashboard:',
                text: 'Nytt design og optimalisert datainnhenting for raskere innlasting.',
            },
            {
                title: 'Ytelse i tabeller:',
                text: 'Tabeller lastes nå betydelig raskere med redusert ventetid før visning.',
            },
            {
                title: 'Designendringer i tabellene:',
                text: 'Ny lastingsindikator gjør at tabellen vises før all data er ferdig innlastet.',
            },
            {
                title: 'Filtrering i instans-tabellen:',
                text: 'Sidepanelet er erstattet av en modal. Filterknappen viser nå antall aktive filtre.',
            },
            {
                title: 'Konfigurasjonssiden:',
                text: 'Små visuelle justeringer for et mer helhetlig uttrykk.',
            },
            {
                title: 'Layout:',
                text: 'Alle sider følger nå en enhetlig layout for konsekvent plassering av elementer.',
            },
            {
                title: 'Kommentarer i konfigurasjonsversjonstabeller:',
                text: 'Lange kommentarer trunkeres med ellipsis for å hindre layoutfeil som skjulte handlingsknappen.',
            },
        ],
    },
    {
        heading: 'Desember 2025',
        updates: [
            {
                text: 'Omskriving av pakker og versjonsoppdateringer.',
            },
        ],
    },
    {
        heading: 'Oktober 2025',
        updates: [
            {
                title: 'Endringshistorikk:',
                text: 'Du kan nå se hvem som har gjort endringer i konfigurasjoner og når de ble gjort.',
            },
        ],
    },
    {
        heading: 'Juni 2025',
        updates: [
            {
                title: 'Skjema for ny integrasjon:',
                text: 'Skjemaet for å opprette en ny integrasjon er nå oppdatert slik at man ikke lengre kan velge en integrasjon fra en kilde som allerede finnes. Integrasjonen vil være synlig i nedtrekksfeltet, men ikke mulig å velge.',
            },
            {
                text: 'I tillegg er det samme skjemaet nå forbedret med en rekke små endringer for å gjøre det mer brukervennlig.',
            },
        ],
    },
    {
        heading: 'Mai 2025',
        updates: [
            {
                title: 'Utlogging:',
                text: 'Det er nå mulig å logge ut fra FLYT via en knapp i menyen.',
            },
            {
                text: 'Små designforbedringer på menyen.',
            },
            {
                text: 'Opprydding av versjonslogger på ulike språk',
            },
        ],
    },
    {
        heading: 'April 2025',
        updates: [
            {
                text: 'Støtte for filtrering i instansoversikten',
            },
            {
                text: 'Lagt til flere detaljer i dashbordet for diverse statuser på instanser',
            },
        ],
    },
    {
        heading: 'Februar 2025',
        updates: [
            {
                text: 'Konverter til nytt Novari-tema',
            },
            {
                text: 'Flyttet rullefelt til vindu, still fokus',
            },
        ],
    },
    {
        heading: 'Oktober 2024',
        updates: [
            {
                text: 'Støtte for VIGO OT',
            },
            {
                text: 'Lagt til bedre og mer presis feilhåndtering',
            },
        ],
    },
    {
        heading: 'September 2024',
        updates: [
            {
                text: 'Sletting av mellomlagrede instanser',
            },
            {
                text: 'Lagt til tilgangsstyring på kildeapplikasjon',
            },
        ],
    },
    {
        heading: 'August 2024',
        updates: [
            {
                text: 'Lagt til manuell behandling av instanser',
            },
        ],
    },
    {
        heading: 'April 2024',
        updates: [
            {
                title: '10.4:',
                text: 'Ny verdikonvertering krever unikt navn for å gjøre dem enklere å bruke i konfigurasjoner',
            },
        ],
    },
    {
        heading: 'Februar 2024',
        updates: [
            {
                title: '3.2:',
                text: 'Navneendring i konfigurasjonsoppsett, "dynamisk verdi" heter nå "egendefinert verdi".',
            },
        ],
    },
    {
        heading: 'Januar 2024',
        updates: [
            {
                title: '20.1:',
                text: 'Lagt til mulighet for å velge å vise flere instanser og integrasjoner per side i tabellene',
            },
            {
                title: '11.1:',
                text: 'Fjernet menyvalget for "NY" og opprettet knapp for ny integrasjon på integrasjonssiden.',
            },
            {
                title: '5.1:',
                text: 'Oppdatert/nytt design på sidene for ny integrasjon og konfigurasjonsoppsett, språkvalg på menybar',
            },
            {
                title: '5.1:',
                text: 'Nytt utseende på Dashbord - Innhold fra supportsiden ligger nå her.',
            },
        ],
    },
    {
        heading: 'Desember 2023',
        updates: [
            {
                title: '27.12:',
                text: 'Lagt til støtte for engelsk språk i FLYT.',
            },
            {
                title: '12.12:',
                text: 'Nytt design av integrasjonsoversikten.',
            },
            {
                title: '11.12:',
                text: 'Lagt til støtte for nynorsk språk i FLYT.',
            },
            {
                title: '8.12:',
                text: 'Forbedret visning av verdikonvertering med flere verdier. Nytt design av instanssiden hvor all informasjon er samlet på én flate.',
            },
            {
                title: '1.12:',
                text: 'La til ny side med visning av versjoner og hva som er nytt i FLYT.',
            },
        ],
    },
    {
        heading: 'November 2023',
        updates: [
            {
                title: '30.11:',
                text: 'Nytt design av vertikonverteringssiden og oppdaterete feilmeldinger for instans som feilet ved innsending.',
            },
            {
                title: '27.11:',
                text: 'Nytt design på supportsiden.',
            },
            {
                title: '23.11:',
                text: 'Diverse feilrettinger og noe endring av brukergrensesnittet.',
            },
        ],
    },
];
