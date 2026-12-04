// Critical components: Normal import (always needed)

import Layout from "@components/Layout";
import { lazy } from "react";
import { createBrowserRouter, Link } from "react-router-dom";
import { binariaWorlds } from "@/data/binaria";

// All pages: Lazy loading
const Colors = lazy(() => import("@pages/colors.mdx"));
const GymCSS = lazy(() => import("@pages/css.mdx"));
const Binary = lazy(() => import("@pages/fms/binary.mdx"));
const Hardware = lazy(() => import("@pages-fms/hardware.jsx"));
const Hex = lazy(() => import("@pages/fms/hex.mdx"));
const FMSIndex = lazy(() => import("@pages/fms/index.mdx"));
const BiitStory = lazy(() => import("@pages-fms/biit-story.jsx"));
const VonNeumannStory = lazy(() => import("@pages-fms/von-neumann-story.jsx"));
const ByteQuiz = lazy(() => import("@pages-fms/byte-quiz.jsx"));
const ByteQuizBits = lazy(() => import("@pages-fms/byte-quiz-bits.jsx"));
const Pictures = lazy(() => import("@pages/fms/pictures.mdx"));
const Binaria = lazy(() => import("@pages-fms/binaria.jsx"));
const BinariaWelt = lazy(() => import("@pages-fms/binaria-welt.jsx"));
const BinariaLevelQuiz = lazy(
  () => import("@pages-fms/binaria-level-quiz.jsx"),
);
const FmsSVGStory = lazy(() => import("@pages-fms/svg-story.jsx"));
const FmsSVGKreis = lazy(() => import("@pages-fms/svg-kreis.jsx"));
const FmsSVGRechteck = lazy(() => import("@pages-fms/svg-rechteck.jsx"));
const FmsSVGFormenBoss = lazy(() => import("@pages-fms/svg-formen-boss.jsx"));
const FmsSVGLinie = lazy(() => import("@pages-fms/svg-linie.jsx"));
const FmsSVGPolyline = lazy(() => import("@pages-fms/svg-polyline.jsx"));
const FmsSVGPolygon = lazy(() => import("@pages-fms/svg-polygon.jsx"));
const FmsSVGLinienBoss = lazy(() => import("@pages-fms/svg-linien-boss.jsx"));
const FmsSVGPfade1 = lazy(() => import("@pages-fms/svg-pfade-1.jsx"));
const FmsSVGPfade2 = lazy(() => import("@pages-fms/svg-pfade-2.jsx"));
const FmsSVGPfadeBoss = lazy(() => import("@pages-fms/svg-pfade-boss.jsx"));
const FmsSVGMix = lazy(() => import("@pages-fms/svg-mix.jsx"));
const FmsSVGEndboss = lazy(() => import("@pages-fms/svg-endboss.jsx"));
const FmsSVGWip = lazy(() => import("@pages-fms/svg-wip.jsx"));
const FmsSVG = lazy(() => import("@pages/fms/svg.mdx"));
const FmsSVGAnimation = lazy(() => import("@pages/fms/svg-animation.mdx"));
const FmsSVGAufgaben = lazy(() => import("@pages/fms/svg-aufgaben.mdx"));
const FmsSVGLine = lazy(() => import("@pages/fms/svg-line.mdx"));
const FmsSVGPath = lazy(() => import("@pages/fms/svg-path.mdx"));
const FmsSVGPath02 = lazy(() => import("@pages/fms/svg-path-2.mdx"));
const FmsSVGTransformation = lazy(() => import("@pages/fms/svg-transform.mdx"));
const Grammar = lazy(() => import("@pages/grammar.mdx"));
const GymHTML = lazy(() => import("@pages/html.mdx"));
const Index = lazy(() => import("@pages/index.mdx"));
const Information = lazy(() => import("@pages/information.mdx"));
const GymJS = lazy(() => import("@pages/javascript.mdx"));
const Languages = lazy(() => import("@pages/languages.mdx"));
const Obsidian = lazy(() => import("@pages/obsidian.mdx"));
const ObsidianMarkdown = lazy(() => import("@pages/obsidian-md.mdx"));
const PInstall = lazy(() => import("@pages/praktikum/installation.mdx"));
const Regex = lazy(() => import("@pages/regex.mdx"));
const GymInternet = lazy(() => import("@pages-gym/internet.jsx"));
const GymInternetKarte = lazy(() => import("@pages-gym/internet-karte.jsx"));
const GymInternetQuiz = lazy(() => import("@pages-gym/internet-quiz.jsx"));
const GymNetzwerke = lazy(() => import("@pages-gym/netzwerke.jsx"));
const GymNetzwerkeQuiz = lazy(() => import("@pages-gym/netzwerke-quiz.jsx"));
const GymVPN = lazy(() => import("@pages-gym/vpn.jsx"));
const GymVPNQuiz = lazy(() => import("@pages-gym/vpn-quiz.jsx"));
const GymVerschluesselung = lazy(
  () => import("@pages-gym/verschluesselung.jsx"),
);
const GymVerschluesselungQuiz = lazy(
  () => import("@pages-gym/verschluesselung-quiz.jsx"),
);
const GymSchluesselaustausch = lazy(
  () => import("@pages-gym/schluesselaustausch.jsx"),
);
const GymSchluesselaustauschQuiz = lazy(
  () => import("@pages-gym/schluesselaustausch-quiz.jsx"),
);
const GymPasswoerter = lazy(() => import("@pages-gym/passwoerter.jsx"));
const GymPasswoerterQuiz = lazy(
  () => import("@pages-gym/passwoerter-quiz.jsx"),
);
const GymPraesentationNetzwerke = lazy(
  () => import("@pages-gym/praesentation-netzwerke.jsx"),
);
const GymPraesentationKrypto = lazy(
  () => import("@pages-gym/praesentation-krypto.jsx"),
);
const GymJSAufgaben = lazy(() => import("@pages-gym/js-aufgaben.jsx"));
const GymJSConditions = lazy(() => import("@pages-gym/js-bedingungen.jsx"));
const GymJSFunctions = lazy(() => import("@pages-gym/js-functions.jsx"));
const GymJSLists = lazy(() => import("@pages-gym/js-lists.jsx"));
const GymJSLoops = lazy(() => import("@pages-gym/js-loops.jsx"));
const GymJSLoopsFunctions = lazy(
  () => import("@pages-gym/js-loops-functions.jsx"),
);
const GymJSVariables = lazy(() => import("@pages-gym/js-variables.jsx"));
const KaplayIntro = lazy(() => import("@pages-gym/kaplay-intro.jsx"));
const KaplayGameObjects = lazy(
  () => import("@pages-gym/kaplay-gameobjects.jsx"),
);
const KaplayInteraction = lazy(
  () => import("@pages-gym/kaplay-interaction.jsx"),
);
const KaplayScenes = lazy(() => import("@pages-gym/kaplay-scenes.jsx"));
const KaplayComponents = lazy(() => import("@pages-gym/kaplay-components.jsx"));
const KaplayEvents = lazy(() => import("@pages-gym/kaplay-events.jsx"));
const KaplayTags = lazy(() => import("@pages-gym/kaplay-tags.jsx"));
const KaplayCollisions = lazy(() => import("@pages-gym/kaplay-collisions.jsx"));
const KaplayCamera = lazy(() => import("@pages-gym/kaplay-camera.jsx"));
const KaplayTeamwork = lazy(() => import("@pages-gym/kaplay-teamwork.jsx"));
const Path = lazy(() => import("@components/Path.jsx"));
const Excel = lazy(() => import("@pages/fms/excel.mdx"));
const ExcelSpielplan = lazy(() => import("@pages/fms/excel-spielplan.mdx"));
const FmsHTML = lazy(() => import("@pages/fms/html.mdx"));
const FmsInternet = lazy(() => import("@pages/fms/internet.mdx"));
const FmsInternetQuiz = lazy(() => import("@pages/fms/internet-quiz.mdx"));
const FmsInternetStory = lazy(() => import("@pages/fms/internet-story.mdx"));
const FmsJavascript = lazy(() => import("@pages/fms/javascript.mdx"));
const FmsVerschluesselungQuiz = lazy(
  () => import("@pages/fms/verschluesselung-quiz.mdx"),
);
const FmsVPN = lazy(() => import("@pages/fms/vpn.mdx"));
const FmsVPNQuiz = lazy(() => import("@pages/fms/vpn-quiz.mdx"));
const FmsInternetKarte = lazy(() => import("@pages-fms/internet-karte.jsx"));
const FmsPasswoerter = lazy(() => import("@pages-fms/passwoerter.jsx"));
const Schluesselaustausch = lazy(
  () => import("@pages-fms/schluesselaustausch.jsx"),
);
const FmsVerschluesselung = lazy(
  () => import("@pages-fms/verschluesselung.jsx"),
);
const FmsAlgorithmen = lazy(() => import("@pages-fms/algorithmen.jsx"));
const FmsAlgorithmenLoops = lazy(
  () => import("@pages-fms/algorithmen-loops.jsx"),
);
const FmsAlgorithmenAufgaben = lazy(
  () => import("@pages-fms/algorithmen-aufgaben.jsx"),
);
const FmsAlgorithmenSortieren = lazy(
  () => import("@pages-fms/algorithmen-sortieren.jsx"),
);
const FmsAlgorithmenSuchen = lazy(
  () => import("@pages-fms/algorithmen-suchen.jsx"),
);
const FmsMermaidTest = lazy(() => import("@pages-fms/mermaid-test.jsx"));
const FmsAlgorithmenMathematik = lazy(
  () => import("@pages-fms/algorithmen-mathematik.jsx"),
);
const FmsAlgorithmenStrings = lazy(
  () => import("@pages-fms/algorithmen-strings.jsx"),
);
const FmsAlgorithmenAlltag = lazy(
  () => import("@pages-fms/algorithmen-alltag.jsx"),
);
const FmsAlgorithmenGlossar = lazy(
  () => import("@pages-fms/algorithmen-glossar.jsx"),
);
const FmsWebdesign = lazy(() => import("@pages-fms/webdesign.jsx"));
const GymByod = lazy(() => import("@pages-gym/byod.jsx"));
const FmsWord = lazy(() => import("@pages/fms/word.jsx"));
const FmsWordArchive = lazy(() => import("@pages/fms/word-archive.mdx"));
const FmsWordFormatvorlagen = lazy(
  () => import("@pages/fms/word-formatvorlagen.jsx"),
);
const FmsWordInhaltsverzeichnis = lazy(
  () => import("@pages/fms/word-inhaltsverzeichnis.jsx"),
);
const FmsWordSeitenzahlen = lazy(
  () => import("@pages/fms/word-seitenzahlen.jsx"),
);
const FmsWordProbleme = lazy(() => import("@pages/fms/word-probleme.jsx"));
const FmsWordLatex = lazy(() => import("@pages/fms/word-latex.jsx"));

// EF - Programmieren mit JavaScript
const EFEditor = lazy(() => import("@pages-ef/js-editor.jsx"));
const EFEinstieg = lazy(() => import("@pages-ef/js-einstieg.jsx"));
const EFUebersicht = lazy(() => import("@pages-ef/js-uebersicht.jsx"));
const EFGrundinstallation = lazy(() => import("@pages-ef/js-grundlagen.jsx"));
const EFAufgaben = lazy(() => import("@pages-ef/aufgaben.jsx"));
const EFVariablen = lazy(() => import("@pages-ef/js-variablen.jsx"));
const EFBedingungen = lazy(() => import("@pages-ef/js-bedingungen.jsx"));
const EFListen = lazy(() => import("@pages-ef/js-listen.jsx"));
const EFSchleifen = lazy(() => import("@pages-ef/js-schleifen.jsx"));
const EFUserInput = lazy(() => import("@pages-ef/js-user-input.jsx"));
const EFFunktionen = lazy(() => import("@pages-ef/js-funktionen.jsx"));
const EFObjekte = lazy(() => import("@pages-ef/js-objekte.jsx"));
const EFFunktionales = lazy(
  () => import("@pages-ef/js-funktionales-programmieren.jsx"),
);
const EFKlassen = lazy(() => import("@pages-ef/js-klassen.jsx"));
const EFRepetition = lazy(() => import("@pages-ef/js-repetition.jsx"));
const EFFunktionenTheorie = lazy(
  () => import("@pages-ef/js-funktionen-theorie.jsx"),
);
const EFObjekteTheorie = lazy(() => import("@pages-ef/js-objekte-theorie.jsx"));
const EFAufgabenFunktionenObjekte = lazy(
  () => import("@pages-ef/js-aufgaben-funktionen-objekte.jsx"),
);
const EFRepetitionFunktionenObjekte = lazy(
  () => import("@pages-ef/js-repetition-funktionen-objekte.jsx"),
);
const EFStandardAlgorithmen = lazy(
  () => import("@pages-ef/js-standard-algorithmen.jsx"),
);
const EFBubbleSort = lazy(() => import("@pages-ef/js-bubblesort.jsx"));
const EFQuickSort = lazy(() => import("@pages-ef/js-quicksort.jsx"));
const EFLaufzeitanalyse = lazy(
  () => import("@pages-ef/js-laufzeitanalyse.jsx"),
);
const EFAufgabenAlgorithmen = lazy(
  () => import("@pages-ef/js-aufgaben-algorithmen.jsx"),
);
const EFRepetitionAlgorithmen = lazy(
  () => import("@pages-ef/js-repetition-algorithmen.jsx"),
);
const EFFPTheorie = lazy(() => import("@pages-ef/js-fp-theorie.jsx"));
const EFAufgabenFP = lazy(() => import("@pages-ef/js-aufgaben-fp.jsx"));
const EFRepetitionFP = lazy(() => import("@pages-ef/js-repetition-fp.jsx"));
const EFOOPTheorie = lazy(() => import("@pages-ef/js-oop-theorie.jsx"));
const EFAufgabenOOP = lazy(() => import("@pages-ef/js-aufgaben-oop.jsx"));
const EFKIGraphensuche = lazy(() => import("@pages-ef/ki-graphensuche.jsx"));
const EFKIRoutenplanung = lazy(() => import("@pages-ef/ki-routenplanung.jsx"));
const EFKIRoutenplanungPaper = lazy(
  () => import("@pages-ef/ki-routenplanung-paper.jsx"),
);
const EFKIAufgabenGraphensucheHand = lazy(
  () => import("@pages-ef/ki-aufgaben-graphensuche-hand.jsx"),
);
const EFKIAufgabenGraphensucheCode = lazy(
  () => import("@pages-ef/ki-aufgaben-graphensuche-code.jsx"),
);
const EFKIHeuristiken = lazy(() => import("@pages-ef/ki-heuristiken.jsx"));
const EFKIAufgabenHeuristikenHand = lazy(
  () => import("@pages-ef/ki-aufgaben-heuristiken-hand.jsx"),
);
const EFKIAufgabenHeuristikenCode = lazy(
  () => import("@pages-ef/ki-aufgaben-heuristiken-code.jsx"),
);
const EFKIHausaufgabenPaper = lazy(
  () => import("@pages-ef/ki-hausaufgaben-paper.jsx"),
);
const EFKIProbabilistischesPlanen = lazy(
  () => import("@pages-ef/ki-probabilistisches-planen.jsx"),
);
const EFKIAufgabenMCTSHand = lazy(
  () => import("@pages-ef/ki-aufgaben-mcts-hand.jsx"),
);
const EFKIAufgabenMCTSCode = lazy(
  () => import("@pages-ef/ki-aufgaben-mcts-code.jsx"),
);
const EFKINeuronaleNetze = lazy(
  () => import("@pages-ef/ki-neuronale-netze.jsx"),
);
const EFKINeuronaleNetzeRegression = lazy(
  () => import("@pages-ef/ki-neuronale-netze-regression.jsx"),
);
const EFKIAufgabenZiffernerkennungCode = lazy(
  () => import("@pages-ef/ki-aufgaben-ziffernerkennung-code.jsx"),
);
const EFKIKlassifikation = lazy(
  () => import("@pages-ef/ki-klassifikation.jsx"),
);
const EFKIEntscheidungsbaeume = lazy(
  () => import("@pages-ef/ki-entscheidungsbaeume.jsx"),
);
const EFKIRandomForest = lazy(() => import("@pages-ef/ki-random-forest.jsx"));
const EFKIKnn = lazy(() => import("@pages-ef/ki-knn.jsx"));
const EFKISvm = lazy(() => import("@pages-ef/ki-svm.jsx"));
const EFKINaiveBayes = lazy(() => import("@pages-ef/ki-naive-bayes.jsx"));
const EFKIVerfahrenVergleich = lazy(
  () => import("@pages-ef/ki-verfahren-vergleich.jsx"),
);
const EFKIClustering = lazy(() => import("@pages-ef/ki-clustering.jsx"));
const EFKIModelleBewerten = lazy(
  () => import("@pages-ef/ki-modelle-bewerten.jsx"),
);
const EFKILineareRegression = lazy(
  () => import("@pages-ef/ki-lineare-regression.jsx"),
);
const EFKIRegressionVerfahren = lazy(
  () => import("@pages-ef/ki-regression-verfahren.jsx"),
);
const EFKIAufgabenBaeumeHand = lazy(
  () => import("@pages-ef/ki-aufgaben-baeume-hand.jsx"),
);
const EFKIAufgabenBewertenHand = lazy(
  () => import("@pages-ef/ki-aufgaben-bewerten-hand.jsx"),
);
const EFKIAufgabenKnnSvmBayesHand = lazy(
  () => import("@pages-ef/ki-aufgaben-knn-svm-bayes-hand.jsx"),
);
const EFKIAufgabenClusteringHand = lazy(
  () => import("@pages-ef/ki-aufgaben-clustering-hand.jsx"),
);

const BoxModel = lazy(() => import("../components/BoxModel"));
const CodePen = lazy(() => import("../components/CodePen"));
const CodePenSVG = lazy(() => import("../components/CodePenSVG"));
const RegexEditor = lazy(() => import("../components/RegexEditor"));
const NotesPage = lazy(() => import("../pages/notes/index"));

// Route configuration as plain objects (SSG-compatible)
export const routes = [
  // Standalone routes (no Layout wrapper)
  { path: "ef/editor", element: <EFEditor /> },

  {
    path: "/",
    element: <Layout />,
    children: [
      // Alle
      { path: "/", element: <Index /> },

      // Gym Theorie
      { path: "obsidian", element: <Obsidian /> },
      { path: "obsidian-md", element: <ObsidianMarkdown /> },
      { path: "colors", element: <Colors /> },
      { path: "information", element: <Information /> },
      { path: "sprachen", element: <Languages /> },
      { path: "grammar", element: <Grammar /> },
      { path: "regex", element: <Regex /> },
      { path: "html", element: <GymHTML /> },
      { path: "css", element: <GymCSS /> },
      { path: "javascript", element: <GymJS /> },
      { path: "js-variables", element: <GymJSVariables /> },
      { path: "js-bedingungen", element: <GymJSConditions /> },
      { path: "js-functions", element: <GymJSFunctions /> },
      { path: "js-lists", element: <GymJSLists /> },
      { path: "js-loops", element: <GymJSLoops /> },
      { path: "js-loops-functions", element: <GymJSLoopsFunctions /> },
      { path: "js-aufgaben", element: <GymJSAufgaben /> },

      // Gym Kaplay
      { path: "kaplay-intro", element: <KaplayIntro /> },
      { path: "kaplay-gameobjects", element: <KaplayGameObjects /> },
      { path: "kaplay-interaction", element: <KaplayInteraction /> },
      { path: "kaplay-scenes", element: <KaplayScenes /> },
      { path: "kaplay-components", element: <KaplayComponents /> },
      { path: "kaplay-events", element: <KaplayEvents /> },
      { path: "kaplay-tags", element: <KaplayTags /> },
      { path: "kaplay-collisions", element: <KaplayCollisions /> },
      { path: "kaplay-camera", element: <KaplayCamera /> },
      { path: "kaplay-teamwork", element: <KaplayTeamwork /> },

      // Gym Praktikum
      { path: "praktikum/install", element: <PInstall /> },

      // Gym Internet und Sicherheit — Präsentationen
      {
        path: "gym/praesentation-netzwerke",
        element: <GymPraesentationNetzwerke />,
      },
      {
        path: "gym/praesentation-krypto",
        element: <GymPraesentationKrypto />,
      },

      // Gym Internet und Sicherheit
      { path: "gym/internet", element: <GymInternet /> },
      { path: "gym/internet-karte", element: <GymInternetKarte /> },
      { path: "gym/internet-quiz", element: <GymInternetQuiz /> },
      { path: "gym/netzwerke", element: <GymNetzwerke /> },
      { path: "gym/netzwerke-quiz", element: <GymNetzwerkeQuiz /> },
      { path: "gym/vpn", element: <GymVPN /> },
      { path: "gym/vpn-quiz", element: <GymVPNQuiz /> },
      { path: "gym/verschluesselung", element: <GymVerschluesselung /> },
      {
        path: "gym/verschluesselung-quiz",
        element: <GymVerschluesselungQuiz />,
      },
      { path: "gym/schluesselaustausch", element: <GymSchluesselaustausch /> },
      {
        path: "gym/schluesselaustausch-quiz",
        element: <GymSchluesselaustauschQuiz />,
      },
      { path: "gym/passwoerter", element: <GymPasswoerter /> },
      { path: "gym/passwoerter-quiz", element: <GymPasswoerterQuiz /> },

      // BYOD
      { path: "byod", element: <GymByod /> },

      // FMS Routes 1. Klasse
      { path: "fms-theorie", element: <FMSIndex /> },

      // Binaria — spielerische Übersichtskarte
      { path: "/fms/binaria", element: <Binaria /> },
      ...binariaWorlds.map((world) => ({
        path: `/fms/binaria/${world.id}`,
        element: <BinariaWelt worldId={world.id} />,
      })),
      // Level-Quiz am Ende jedes Levels (schaltet das nächste Level frei)
      ...binariaWorlds.flatMap((world) =>
        world.levels.map((level) => ({
          path: `/fms/binaria/${world.id}/${level.id}/quiz`,
          element: <BinariaLevelQuiz worldId={world.id} levelId={level.id} />,
        })),
      ),

      { path: "/fms/biit-story", element: <BiitStory /> },
      { path: "/fms/von-neumann-story", element: <VonNeumannStory /> },
      { path: "/fms/byte-quiz", element: <ByteQuiz /> },
      { path: "/fms/byte-quiz-bits", element: <ByteQuizBits /> },
      { path: "/fms/hardware", element: <Hardware /> },
      { path: "/fms/binary", element: <Binary /> },
      { path: "/fms/hex", element: <Hex /> },
      { path: "pictures", element: <Pictures /> },
      { path: "/fms/svg-story", element: <FmsSVGStory /> },
      { path: "/fms/svg-kreis", element: <FmsSVGKreis /> },
      { path: "/fms/svg-rechteck", element: <FmsSVGRechteck /> },
      { path: "/fms/svg-formen-boss", element: <FmsSVGFormenBoss /> },
      { path: "/fms/svg", element: <FmsSVG /> },
      { path: "/fms/svg-line", element: <FmsSVGLine /> },
      { path: "/fms/svg-path", element: <FmsSVGPath /> },
      { path: "/fms/svg-aufgaben", element: <FmsSVGAufgaben /> },
      { path: "/fms/svg-path-2", element: <FmsSVGPath02 /> },
      {
        path: "/fms/svg-transformation",
        element: <FmsSVGTransformation />,
      },
      {
        path: "/fms/svg-animation",
        element: <FmsSVGAnimation />,
      },
      { path: "/fms/svg-linie", element: <FmsSVGLinie /> },
      { path: "/fms/svg-polyline", element: <FmsSVGPolyline /> },
      { path: "/fms/svg-polygon", element: <FmsSVGPolygon /> },

      // Geplante Kapitel von Vektoria — vorerst Platzhalter
      { path: "/fms/svg-linien-boss", element: <FmsSVGLinienBoss /> },
      { path: "/fms/svg-pfade-1", element: <FmsSVGPfade1 /> },
      { path: "/fms/svg-pfade-2", element: <FmsSVGPfade2 /> },
      {
        path: "/fms/svg-pfade-boss",
        element: <FmsSVGPfadeBoss />,
      },
      {
        path: "/fms/svg-animation-1",
        element: (
          <FmsSVGWip
            title="Animationen 1 — Bewegung"
            worldId="animatia"
            worldName="Animatia"
          />
        ),
      },
      {
        path: "/fms/svg-animation-2",
        element: (
          <FmsSVGWip
            title="Animationen 2 — Timing und Pfade"
            worldId="animatia"
            worldName="Animatia"
          />
        ),
      },
      {
        path: "/fms/svg-animation-boss",
        element: (
          <FmsSVGWip
            title="Zwischenboss: Der Zeitgeist"
            worldId="animatia"
            worldName="Animatia"
          />
        ),
      },
      {
        path: "/fms/svg-mix",
        element: <FmsSVGMix />,
      },
      {
        path: "/fms/svg-endboss",
        element: <FmsSVGEndboss />,
      },
      // Internet und Sicherheit
      { path: "/fms/internet", element: <FmsInternet /> },
      { path: "/fms/internet-karte", element: <FmsInternetKarte /> },
      { path: "/fms/internet-story", element: <FmsInternetStory /> },
      { path: "/fms/internet-quiz", element: <FmsInternetQuiz /> },
      { path: "/fms/vpn", element: <FmsVPN /> },
      { path: "/fms/vpn-quiz", element: <FmsVPNQuiz /> },
      { path: "/fms/verschluesselung", element: <FmsVerschluesselung /> },
      { path: "/fms/passwoerter", element: <FmsPasswoerter /> },
      {
        path: "/fms/schluesselaustausch",
        element: <Schluesselaustausch />,
      },
      {
        path: "/fms/verschluesselung-quiz",
        element: <FmsVerschluesselungQuiz />,
      },
      {
        path: "/fms/algorithmen",
        element: <FmsAlgorithmen />,
      },
      {
        path: "/fms/algorithmen-loops",
        element: <FmsAlgorithmenLoops />,
      },
      {
        path: "/fms/algorithmen-aufgaben",
        element: <FmsAlgorithmenAufgaben />,
      },
      {
        path: "/fms/algorithmen-sortieren",
        element: <FmsAlgorithmenSortieren />,
      },
      {
        path: "/fms/algorithmen-suchen",
        element: <FmsAlgorithmenSuchen />,
      },
      {
        path: "/fms/mermaid-test",
        element: <FmsMermaidTest />,
      },
      {
        path: "/fms/algorithmen-mathematik",
        element: <FmsAlgorithmenMathematik />,
      },
      {
        path: "/fms/algorithmen-strings",
        element: <FmsAlgorithmenStrings />,
      },
      {
        path: "/fms/algorithmen-alltag",
        element: <FmsAlgorithmenAlltag />,
      },
      {
        path: "/fms/algorithmen-glossar",
        element: <FmsAlgorithmenGlossar />,
      },

      // FMS Routes 2. Klasse
      { path: "/fms/word", element: <FmsWord /> },
      { path: "/fms/word-archive", element: <FmsWordArchive /> },
      { path: "/fms/word-formatvorlagen", element: <FmsWordFormatvorlagen /> },
      {
        path: "/fms/word-inhaltsverzeichnis",
        element: <FmsWordInhaltsverzeichnis />,
      },
      { path: "/fms/word-seitenzahlen", element: <FmsWordSeitenzahlen /> },
      { path: "/fms/word-probleme", element: <FmsWordProbleme /> },
      { path: "/fms/word-latex", element: <FmsWordLatex /> },
      { path: "fms/excel", element: <Excel /> },
      {
        path: "fms/excel-spielplan",
        element: <ExcelSpielplan />,
      },

      { path: "fms/html", element: <FmsHTML /> },
      { path: "fms/webdesign", element: <FmsWebdesign /> },
      { path: "fms/javascript", element: <FmsJavascript /> },

      // EF - Programmieren mit JavaScript
      { path: "ef/js-einstieg", element: <EFEinstieg /> },
      { path: "ef/js-uebersicht", element: <EFUebersicht /> },
      { path: "ef/js-grundlagen", element: <EFGrundinstallation /> },
      { path: "ef/aufgaben", element: <EFAufgaben /> },
      { path: "ef/js-variablen", element: <EFVariablen /> },
      { path: "ef/js-bedingungen", element: <EFBedingungen /> },
      { path: "ef/js-listen", element: <EFListen /> },
      { path: "ef/js-schleifen", element: <EFSchleifen /> },
      { path: "ef/js-user-input", element: <EFUserInput /> },
      { path: "ef/js-funktionen", element: <EFFunktionen /> },
      { path: "ef/js-objekte", element: <EFObjekte /> },
      {
        path: "ef/js-funktionales-programmieren",
        element: <EFFunktionales />,
      },
      { path: "ef/js-klassen", element: <EFKlassen /> },

      // EF Woche 02: Funktionen und Objekte
      { path: "ef/js-repetition", element: <EFRepetition /> },
      { path: "ef/js-funktionen-theorie", element: <EFFunktionenTheorie /> },
      { path: "ef/js-objekte-theorie", element: <EFObjekteTheorie /> },
      {
        path: "ef/js-aufgaben-funktionen-objekte",
        element: <EFAufgabenFunktionenObjekte />,
      },
      {
        path: "ef/js-repetition-funktionen-objekte",
        element: <EFRepetitionFunktionenObjekte />,
      },
      {
        path: "ef/js-standard-algorithmen",
        element: <EFStandardAlgorithmen />,
      },
      { path: "ef/js-bubblesort", element: <EFBubbleSort /> },
      { path: "ef/js-quicksort", element: <EFQuickSort /> },
      { path: "ef/js-laufzeitanalyse", element: <EFLaufzeitanalyse /> },
      {
        path: "ef/js-repetition-algorithmen",
        element: <EFRepetitionAlgorithmen />,
      },
      { path: "ef/js-fp-theorie", element: <EFFPTheorie /> },
      { path: "ef/js-aufgaben-fp", element: <EFAufgabenFP /> },
      { path: "ef/js-repetition-fp", element: <EFRepetitionFP /> },
      { path: "ef/js-oop-theorie", element: <EFOOPTheorie /> },
      { path: "ef/js-aufgaben-oop", element: <EFAufgabenOOP /> },
      { path: "ef/ki-graphensuche", element: <EFKIGraphensuche /> },
      { path: "ef/ki-routenplanung", element: <EFKIRoutenplanung /> },
      {
        path: "ef/ki-routenplanung-paper",
        element: <EFKIRoutenplanungPaper />,
      },
      {
        path: "ef/ki-aufgaben-graphensuche-hand",
        element: <EFKIAufgabenGraphensucheHand />,
      },
      {
        path: "ef/ki-aufgaben-graphensuche-code",
        element: <EFKIAufgabenGraphensucheCode />,
      },
      { path: "ef/ki-heuristiken", element: <EFKIHeuristiken /> },
      {
        path: "ef/ki-aufgaben-heuristiken-hand",
        element: <EFKIAufgabenHeuristikenHand />,
      },
      {
        path: "ef/ki-aufgaben-heuristiken-code",
        element: <EFKIAufgabenHeuristikenCode />,
      },
      {
        path: "ef/ki-hausaufgaben-paper",
        element: <EFKIHausaufgabenPaper />,
      },
      {
        path: "ef/ki-probabilistisches-planen",
        element: <EFKIProbabilistischesPlanen />,
      },
      {
        path: "ef/ki-aufgaben-mcts-hand",
        element: <EFKIAufgabenMCTSHand />,
      },
      {
        path: "ef/ki-aufgaben-mcts-code",
        element: <EFKIAufgabenMCTSCode />,
      },
      {
        path: "ef/ki-neuronale-netze",
        element: <EFKINeuronaleNetze />,
      },
      {
        path: "ef/ki-aufgaben-ziffernerkennung-code",
        element: <EFKIAufgabenZiffernerkennungCode />,
      },
      {
        path: "ef/ki-klassifikation",
        element: <EFKIKlassifikation />,
      },
      {
        path: "ef/ki-entscheidungsbaeume",
        element: <EFKIEntscheidungsbaeume />,
      },
      {
        path: "ef/ki-random-forest",
        element: <EFKIRandomForest />,
      },
      {
        path: "ef/ki-knn",
        element: <EFKIKnn />,
      },
      {
        path: "ef/ki-svm",
        element: <EFKISvm />,
      },
      {
        path: "ef/ki-naive-bayes",
        element: <EFKINaiveBayes />,
      },
      {
        path: "ef/ki-verfahren-vergleich",
        element: <EFKIVerfahrenVergleich />,
      },
      {
        path: "ef/ki-clustering",
        element: <EFKIClustering />,
      },
      {
        path: "ef/ki-aufgaben-baeume-hand",
        element: <EFKIAufgabenBaeumeHand />,
      },
      {
        path: "ef/ki-aufgaben-bewerten-hand",
        element: <EFKIAufgabenBewertenHand />,
      },
      {
        path: "ef/ki-aufgaben-knn-svm-bayes-hand",
        element: <EFKIAufgabenKnnSvmBayesHand />,
      },
      {
        path: "ef/ki-aufgaben-clustering-hand",
        element: <EFKIAufgabenClusteringHand />,
      },
      {
        path: "ef/ki-modelle-bewerten",
        element: <EFKIModelleBewerten />,
      },
      {
        path: "ef/ki-lineare-regression",
        element: <EFKILineareRegression />,
      },
      {
        path: "ef/ki-regression-verfahren",
        element: <EFKIRegressionVerfahren />,
      },
      {
        path: "ef/ki-neuronale-netze-regression",
        element: <EFKINeuronaleNetzeRegression />,
      },
      {
        path: "ef/js-aufgaben-algorithmen",
        element: <EFAufgabenAlgorithmen />,
      },

      // TODO: Comment these out if no longer tested
      { path: "codepen", element: <CodePen /> },
      { path: "codepensvg", element: <CodePenSVG /> },
      { path: "regexeditor", element: <RegexEditor /> },
      { path: "boxmodel", element: <BoxModel /> },

      { path: "path-editor", element: <Path /> },

      // Notes
      { path: "notes", element: <NotesPage /> },

      // Was passiert wenn die Route falsch ist.
      {
        path: "*", // Catch-all route for invalid paths
        // TODO: Beim Reload oder externen aufruf, muss die richtige seite
        // geladen werden. Im Moment wird die Startseite geladen
        // element: <Navigate to="/" replace />,
        element: (
          <div>
            Leider wurde hier keine Webseite gefunden. Gehe zurück zum{" "}
            <Link to="/">Start</Link>
          </div>
        ),
      },
    ],
  },
];

// Extract all route paths for SSG (excluding catch-all)
export const getAllRoutePaths = () => {
  const paths = [];

  routes.forEach((route) => {
    if (route.children) {
      route.children.forEach((child) => {
        // Skip catch-all route and test routes
        if (
          child.path &&
          child.path !== "*" &&
          !child.path.includes("codepen") &&
          !child.path.includes("regexeditor") &&
          !child.path.includes("boxmodel") &&
          !child.path.includes("path-editor")
        ) {
          // Normalize paths (remove leading slash for consistency)
          const normalizedPath = child.path.startsWith("/")
            ? child.path.slice(1)
            : child.path;
          paths.push(normalizedPath === "/" ? "/" : `/${normalizedPath}`);
        }
      });
    }
  });

  return paths;
};

// Create browser router (existing functionality)
export const createRouter = () => {
  const basename = import.meta.env.VITE_BASE_PATH || "/gym-inf/";
  return createBrowserRouter(routes, {
    basename,
  });
};
