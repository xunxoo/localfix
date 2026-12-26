import { PROVINCES } from "../../data/provinces";
import "./BlindspotProvinceSelector.css";

function BlindspotProvinceSelector({ provinceSlug, onProvinceChange }) {

    return (

        <div className="blindspot-province-selector">

            <label className="blindspot-province-label" htmlFor="blindspot-province-select">
                지역 선택
            </label>

            <select
                id="blindspot-province-select"
                value={provinceSlug ?? ""}
                onChange={(e) => onProvinceChange(e.target.value || null)}
            >

                <option value="" disabled>
                    시/도를 선택하세요
                </option>

                {PROVINCES.map(({ slug, name }) => (
                    <option key={slug} value={slug}>
                        {name}
                    </option>
                ))}

            </select>

        </div>

    );

}

export default BlindspotProvinceSelector;
