import { CompassRose } from "./CompassRose";

/**
 * The navigation button's icon: the compass rose as a small hologram, projected
 * above an emitter ring (the same family as the landing's hologram projector).
 * The rose lies tilted back in 3D, with two dimmer copies beneath it for
 * thickness, in teal-white with scanlines and a soft glow. At rest it sways
 * like a needle settling and flickers now and then. On hover or keyboard focus
 * of its button (the `group`), it lifts and turns to face you, spins up and
 * settles on north, the emitter sends out rings, and one glitch slices it.
 * Styles: globals.css, "Compass hologram". Decorative; the button names itself.
 */
export function CompassHolo() {
  return (
    <span aria-hidden className="compass-holo" data-compass-holo>
      <span className="compass-holo-emitter" />
      <span className="compass-holo-beam" />
      <span className="compass-holo-glitch">
        <span className="compass-holo-tilt">
          <span className="compass-holo-spin">
            <CompassRose size={32} className="compass-holo-layer compass-holo-layer-2" />
            <CompassRose size={32} className="compass-holo-layer compass-holo-layer-1" />
            <CompassRose size={32} className="compass-holo-layer compass-holo-rose" />
            <span className="compass-holo-scan" />
          </span>
        </span>
      </span>
    </span>
  );
}
