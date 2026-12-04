import test from 'node:test';
import assert from 'node:assert/strict';
import { SOCIAL_LINKS, PORTFOLIO_NAME, PORTFOLIO_ROLES } from '../data/socials';
import {
  buildSuperellipsePath,
  checkIconOverlapsSilhouette,
  computeIconPositions,
  computeStageLayout,
} from './orbitMath';

test('all 6 real social links match required URLs and target semantics', () => {
  assert.equal(SOCIAL_LINKS.length, 6);

  const byId = new Map(SOCIAL_LINKS.map((item) => [item.id, item]));

  assert.equal(byId.get('whatsapp')?.href, 'https://wa.me/201039566868');
  assert.equal(byId.get('whatsapp')?.external, true);

  assert.equal(
    byId.get('snapchat')?.href,
    'https://www.snapchat.com/add/omar_hany113?share_id=Wr-M0j0mDwU&locale=ar-EG'
  );
  assert.equal(byId.get('snapchat')?.external, true);

  assert.equal(byId.get('tiktok')?.href, 'https://www.tiktok.com/@omarhany093');
  assert.equal(byId.get('tiktok')?.external, true);

  assert.equal(
    byId.get('facebook')?.href,
    'https://www.facebook.com/share/1CqbDfG8Gm/'
  );
  assert.equal(byId.get('facebook')?.external, true);

  assert.equal(
    byId.get('instagram')?.href,
    'https://www.instagram.com/omarhany896?jplx=MWxpb2k4end4czIzbA=='
  );
  assert.equal(byId.get('instagram')?.external, true);

  assert.equal(byId.get('gmail')?.href, 'mailto:ohany6108@gmail.com');
  // Gmail must open the email client directly, never target="_blank"
  assert.equal(byId.get('gmail')?.external, false);

  assert.equal(PORTFOLIO_NAME, 'OMAR HANY');
  assert.equal(
    PORTFOLIO_ROLES.join(' | '),
    'Creative Designer | Video Editor | Programming Enthusiast'
  );
});

const VIEWPORTS: Array<[string, number, number]> = [
  ['desktop-1440', 1440, 900],
  ['laptop-1280', 1280, 720],
  ['tablet-768', 768, 1024],
  ['mobile-390', 390, 844],
  ['android-412', 412, 915],
  ['android-360', 360, 800],
];

for (const [label, vw, vh] of VIEWPORTS) {
  test(`zero icon-to-body overlap, zero icon-to-icon overlap, and strict bounds on ${label} (${vw}x${vh})`, () => {
    const layout = computeStageLayout(vw, vh);

    // Touch target accessibility (>= 44px)
    assert.ok(
      layout.iconSize >= 44,
      `${label}: iconSize ${layout.iconSize} should be >= 44px`
    );

    // Full body stays completely inside viewport above title zone
    assert.ok(layout.bodyTop > 0, `${label}: bodyTop must be > 0`);
    assert.ok(
      layout.bodyBottom < layout.titleTop,
      `${label}: bodyBottom (${layout.bodyBottom}) must be above titleTop (${layout.titleTop})`
    );

    // Body center X aligns with viewport horizontal center
    const renderedCenterX = layout.imgLeft + layout.imgWidth * ((428 + 995) / (2 * 1536));
    assert.ok(
      Math.abs(renderedCenterX - vw / 2) < 0.5,
      `${label}: body center X should equal viewport center`
    );

    // Verify every 3 degrees of a full 360° orbit with worst-case floating phases
    for (let deg = 0; deg < 360; deg += 3) {
      const orbitRad = (deg * Math.PI) / 180;
      const positions = computeIconPositions(
        SOCIAL_LINKS,
        layout,
        orbitRad,
        deg * 0.17,
        true
      );

      for (let i = 0; i < positions.length; i++) {
        const p = positions[i];
        // Viewport bounds
        assert.ok(
          p.x - layout.iconRadius >= 4,
          `${label} deg=${deg} icon=${i}: clipped left (${p.x - layout.iconRadius})`
        );
        assert.ok(
          p.x + layout.iconRadius <= vw - 4,
          `${label} deg=${deg} icon=${i}: clipped right (${p.x + layout.iconRadius})`
        );
        assert.ok(
          p.y - layout.iconRadius >= 4,
          `${label} deg=${deg} icon=${i}: clipped top (${p.y - layout.iconRadius})`
        );
        assert.ok(
          p.y + layout.iconRadius <= layout.titleTop - 4,
          `${label} deg=${deg} icon=${i}: encroached titleTop (${p.y + layout.iconRadius} vs ${layout.titleTop})`
        );

        // Zero overlap with Omar's face or body silhouette
        const overlaps = checkIconOverlapsSilhouette(
          p.x,
          p.y,
          layout.iconRadius,
          layout,
          layout.minClearance - 0.5
        );
        assert.equal(
          overlaps,
          false,
          `${label} deg=${deg} icon=${i}: overlaps or violates clearance near body`
        );

        // Zero overlap between any two icons
        for (let j = i + 1; j < positions.length; j++) {
          const q = positions[j];
          const centerDist = Math.hypot(p.x - q.x, p.y - q.y);
          assert.ok(
            centerDist > layout.iconSize + 12,
            `${label} deg=${deg}: icons ${i} & ${j} too close (${centerDist.toFixed(1)}px)`
          );
        }
      }
    }
  });
}

test('buildSuperellipsePath produces a valid closed SVG path', () => {
  const path = buildSuperellipsePath(720, 400, 320, 300, 2.15, 64);
  assert.ok(path.startsWith('M'));
  assert.ok(path.endsWith('Z'));
  const commands = path.split(' ').filter((tok) => tok.startsWith('L'));
  assert.equal(commands.length, 63);
});
