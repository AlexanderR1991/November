// HALO · eine frei erfundene, schwebende Filmskulptur.
// Alle Längen sind dimensionslose Bildkoordinaten.
function halo(m) {
  const rad = Math.PI / 180;
  const { cos, sin } = Math;

  // Ein lokales Polarkoordinatensystem für jede der schiefen Kreisflächen.
  // Kleine Abschnitte behalten beim Drehen ihre eigene räumliche Tiefe.
  function plane(tilt, yaw, roll) {
    const a = tilt * rad, b = yaw * rad, c = roll * rad;
    return (angle, radius, depth = 0) => {
      const u = radius * cos(angle * rad), v = radius * sin(angle * rad);
      const h = v * cos(a) - depth * sin(a), z = v * sin(a) + depth * cos(a);
      const w = u * cos(b) + z * sin(b);
      return [w * cos(c) - h * sin(c), w * sin(c) + h * cos(c), z * cos(b) - u * sin(b)];
    };
  }
  const crown = plane(-18, -14, -8);
  const orbit = plane(31, 32, 9);
  const moon = plane(-54, 35, -24);

  function thread(point, start, end, r, h, color, width, n) {
    const step = (end - start) / n;
    for (let i = 0; i < n; i++) {
      m.line([point(start + step * i, r, h), point(start + step * (i + 1), r, h)], color, width);
    }
  }

  // Des Querschnitts letzte Kante trifft die erste. Die Schnittflächen an
  // den Lücken sind eigenständige Polygone, auch auf der Rückseite.
  function band(point, from, to, n, section, colors, ends) {
    const row = angle => section.map(([r, h]) => point(angle, r, h));
    let before = row(from);
    m.face(before, ends);
    for (let k = 1; k <= n; k++) {
      const after = row(from + (to - from) * k / n);
      for (let j = 0; j < before.length; j++) {
        const next = (j + 1) % before.length;
        m.face([before[j], before[next], after[next], after[j]], colors[j]);
      }
      before = after;
    }
    m.face(before.slice().reverse(), ends);
  }

  // Äußerer Bogen aus ungleichen Porzellanschalen. Die kurze kupferne
  // Naht und das Gegenstück auf der Rückseite folgen demselben Profil.
  const shell = [[.828,-.047],[.828,.025],[.847,.061],[.948,.061],
    [.983,.027],[.983,-.039],[.944,-.074],[.866,-.074]];
  const panels = [[60,94],[95.7,122],[122.6,149],[149.6,176],[179,210],
    [211,242],[242.6,266],[273,300],[300.7,333],[334,360],[360.7,382]];
  panels.forEach(([a, b], index) => {
    const n = Math.ceil((b - a) / 7);
    const satin = ['silver','bone','silver','steel','silver','bone','silver','steel','silver','bone','silver'][index];
    band(crown, a, b, n, shell, ['coal','steel',satin,'steel','coal','black','steel','steel'], 'coal');
    thread(crown, a + .6, b - .6, .849, .070, 'ice', 1.15, n);
    thread(crown, a + 1, b - 1, .930, .070, 'copper', 1, n);
    for (const angle of [a + 1.2, b - 1.2]) {
      m.line([crown(angle,.858,.070),crown(angle,.917,.070)],'coal',1);
    }
    for (let k = 0; k < 4; k++) {
      const angle = b - 3.2 - k * 1.2;
      m.line([crown(angle,.889,.071),crown(angle,.914,.071)], index === 3 || index === 7 ? 'ice' : 'steel', .85);
    }
  });
  // Zwei feine Lichtspuren reichen über die Enden des Bogens hinaus.
  thread(crown, 45, 193, .792, -.048, 'copper', 1.3, 25);
  thread(crown, 218, 393, .792, -.048, 'ice', .85, 29);
  for (const angle of [61.6, 380.4]) {
    m.line([crown(angle,.851,.075),crown(angle,.948,.075)],'ember',2.4);
  }

  // Der zweite Bogen zeigt an seinen schmalen Kanten warme Lichtstreifen.
  const inlay = [[.601,-.045],[.601,.023],[.619,.064],[.688,.064],[.719,.008],[.697,-.045]];
  for (const [a,b,n] of [[-21,31,7],[32.6,94,8],[110,197,11],[198.6,252,7],[257,317,8]]) {
    band(orbit, a, b, n, inlay, ['steel','silver','coal','copper','steel','black'], 'silver');
    thread(orbit, a + 1, b - 1, .673, .074, 'ember', 1.1, n);
    for (let j = 0; j < n; j++) {
      const angle = a + (b - a) * (j + .5) / n;
      m.line([orbit(angle,.626,.072),orbit(angle,.651,.072)],j % 4 === 0 ? 'ice' : 'steel',1);
    }
  }

  // Filigraner dritter Kreis. Versetzte Enden halten den Blick auf die
  // Kapsel frei und zeichnen eine schmale Sichel in den leeren Raum.
  for (const [a,b] of [[9,135],[165,316]]) {
    band(moon, a, b, 15, [[.472,-.011],[.474,.018],[.503,.018],[.51,-.011]],
      ['coal','bone','steel','copper'],'silver');
    thread(moon, a + 7, b + 10, .452, -.003, 'ice', .9, 18);
  }

  // Schwebendes Licht im Zentrum. Kleine Facetten statt einer einzelnen
  // großen Fläche erzeugen den Wechsel zwischen matten und hellen Partien.
  const pod = plane(90, 0, -7);
  const profile = [
    [.012,-.432],[.057,-.395],[.101,-.298],[.132,-.200],[.145,-.079],
    [.140,-.060],[.131,-.046],[.131,-.027],[.147,-.014],[.151,.092],
    [.132,.224],[.086,.340],[.040,.391],[.008,.409]
  ];
  const enamel = ['copper','silver','bone','silver','steel','coal','ice','coal','bone','silver','bone','silver','copper'];
  const count = 14;
  for (let i = 0; i < count; i++) {
    const a = 360 * i / count, b = 360 * (i + 1) / count;
    for (let j = 0; j + 1 < profile.length; j++) {
      const [r,h] = profile[j], [nextR,nextH] = profile[j + 1];
      const seam = (i === 3 || i === 9) && (j === 3 || j === 8 || j === 9);
      m.face([pod(a,r,h),pod(b,r,h),pod(b,nextR,nextH),pod(a,nextR,nextH)],
        seam ? 'steel' : enamel[j]);
      if (seam || (i % 3 === 1 && j >= 8 && j <= 10)) {
        const middle = (a + b) / 2;
        m.line([pod(middle,r+.004,h),pod(middle,nextR+.004,nextH)],seam ? 'ice' : 'copper',1.25);
      }
    }
  }
  for (const [r,h] of [profile[0],profile[profile.length - 1]]) {
    m.face(Array.from({length:count}, (_,i) => pod(360 * i / count,r,h)), 'ice');
  }
  thread(pod, -35, 185, .200, -.037, 'copper', 1.15, 20);
  thread(pod, 197, 308, .200, -.037, 'ice', .95, 10);
}
