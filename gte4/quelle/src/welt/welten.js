// Die wählbaren Welten. Regeln und Spielstände sind gleich, eine Welt tauscht nur Bilder, Formen, Licht und ein paar Texte.
const MB = [[3.609, 10.117, 9.447], [3.295, 7.746, 7.009], [3.632, 8.131, 7.238], [13.181, 16.276, 9.686], [2.897, 3.762, 2.514], [3.286, 3.717, 1.703], [13.181, 16.276, 9.686], [2.897, 3.762, 2.514], [3.286, 3.717, 1.703]], masse = l => l.map(([b, h, m]) => ({ b, h, m }));
export const WELTEN = {
  tal: { n: 'Flusstal', t: 'Mittelalter: Wälder, Fachwerk und Schnee im Winter.', zusatz: '', speicher: 'gte4.stand', text: 'Ein paar Familien, ein Fluss, der erste Winter. Baut zusammen ein Dorf auf, oder allein.', gegend: 'Euer Tal',
    baum: 'b', kraut: 'k', MB: masse(MB), BS: [1, 1.12, 1, .72, 2.5, 2.9], nah: (nadel, r) => nadel ? (r < .5 ? 0 : r < .8 ? 1 : 2) : (r < .5 ? 3 : r < .82 ? 4 : 5), fern: (nadel, r) => nadel ? (r < .55 ? 0 : r < .85 ? 1 : 2) : (r < .62 ? 3 : r < .85 ? 4 : 5) },
  dschungel: { n: 'Dschungelmond', t: 'Außerirdische: Riesenbäume, gewachsene Häuser, leuchtende Nächte.', fremd: true, speicher: 'gte4.dschungel.stand', text: 'Ein paar Familien, ein Fluss, ein fremder Mond. Baut im Dschungel zusammen ein Dorf auf, oder allein.', gegend: 'Euer Mond',
    baum: 'd', kraut: 'e', BS: [.92, .95, 1.05, .9, 1.05, 1, .95, 1.05, 1.1],
    MB: masse([[9.695, 15.214, 11.553], [6.305, 10.471, 8.204], [5.202, 6.642, 4.277], [10.642, 13.573, 8.722], [5.693, 6.846, 3.8], [7.399, 9.594, 6.393], [5.128, 7.865, 5.893], [3.194, 8.136, 7.545], [5.204, 9.782, 8.135]]),
    KR: masse([[1.251, 1.412, .642], [1.345, 1.445, .538], [1.093, 1.228, .549], [1.131, 1.137, .29], [.997, .956, .158], [1.01, 1.16, .56], [.78, .897, .435], [.973, 1.208, .729], [.531, .573, .218], [.507, .565, .246]]),
    nah: (nadel, r) => nadel ? (r < .24 ? 0 : r < .5 ? 1 : r < .74 ? 7 : r < .92 ? 2 : 6) : (r < .22 ? 3 : r < .46 ? 4 : r < .68 ? 2 : r < .84 ? 5 : r < .95 ? 8 : 6), fern: (nadel, r) => nadel ? (r < .5 ? 0 : r < .75 ? 1 : r < .93 ? 7 : 6) : (r < .5 ? 3 : r < .65 ? 2 : r < .8 ? 5 : r < .93 ? 8 : 4) }
};
