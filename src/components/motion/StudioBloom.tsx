const petals = [
  ['0px', '-55px', '0deg', '#c8ff38'], ['42px', '-34px', '60deg', '#ff725e'],
  ['48px', '22px', '120deg', '#b99bff'], ['0px', '52px', '180deg', '#00d5c0'],
  ['-48px', '22px', '240deg', '#ff91c8'], ['-42px', '-34px', '300deg', '#ffb52e'],
];

export default function StudioBloom() {
  return <span className="studio-bloom" aria-hidden="true">
    <span className="studio-bloom__core" />
    {petals.map(([x, y, rotation, color], index) => <span className="studio-bloom__petal" key={index} style={{ '--petal-x': x, '--petal-y': y, '--petal-rotation': rotation, '--petal-color': color } as CSSProperties} />)}
    <span className="studio-bloom__orbit studio-bloom__orbit--one"/><span className="studio-bloom__orbit studio-bloom__orbit--two"/>
  </span>;
}
import type { CSSProperties } from 'react';

