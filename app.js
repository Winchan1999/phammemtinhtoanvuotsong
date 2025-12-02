/* ============================================================
   LOGIN SYSTEM
============================================================ */

// Tài khoản mẫu (có thể đổi hoặc thay bằng API sau)
const USERNAME = "bomonvuotsong2025";
const PASSWORD = "vuotsong2025";

// Nếu đã login thì không hiện modal
if (localStorage.getItem("logged") === "true") {
    document.getElementById("loginModal").classList.remove("show");
}

document.getElementById("loginBtn").addEventListener("click", () => {
    let u = document.getElementById("login_user").value.trim();
    let p = document.getElementById("login_pass").value.trim();

    if (u === USERNAME && p === PASSWORD) {
        localStorage.setItem("logged", "true");
        document.getElementById("loginModal").classList.remove("show");
    } else {
        alert("Sai tài khoản hoặc mật khẩu!");
    }
});

/* ============================================================
   SWITCH TABS
============================================================ */
document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".tab-content").forEach(tab => tab.classList.remove("active"));

        btn.classList.add("active");
        document.getElementById(btn.dataset.tab).classList.add("active");
    });
});

/* ============================================================
   TAB 1 — PHÀ PMP
============================================================ */

let pha_vehicle_box = document.getElementById("pha_vehicle_box");
document.getElementById("pha_add_vehicle").addEventListener("click", addPhaVehicle);

function addPhaVehicle() {
    let box = document.createElement("div");
    box.className = "grid";

    box.innerHTML = `
        <div>
            <label>Loại xe</label>
            <select class="pha_lx">
                <option value="Xe bánh lốp">Xe bánh lốp</option>
                <option value="Xe kéo pháo">Xe kéo pháo</option>
                <option value="Xe bánh xích">Xe bánh xích</option>
                <option value="Xe rơ mooc">Xe rơ mooc</option>
                <option value="BKKT khác">BKKT khác</option>
            </select>
        </div>

        <div>
            <label>Trọng lượng Px (T)</label>
            <input type="number" class="pha_px">
        </div>

        <div>
            <label>Số lượng xe</label>
            <input type="number" class="pha_n">
        </div>

        <button class="btn danger" onclick="this.parentElement.remove()">Xóa</button>
    `;

    pha_vehicle_box.appendChild(box);
}

addPhaVehicle(); // tạo 1 hàng mặc định

// Hàm tính nx từ Python
function pha_tinh_nx(loai_xe, Pp, Px) {
    if (Px > (2 / 3) * Pp) return 0;

    if (loai_xe === "Xe bánh lốp") {
        if (Px <= 10) {
            if ([20, 30].includes(Pp)) return 1;
            if ([40, 50].includes(Pp)) return 2;
            if ([60, 70].includes(Pp)) return 4;
            if ([80, 90].includes(Pp)) return 6;
            if ([100, 110, 120].includes(Pp)) return 8;
            if ([130, 140, 150].includes(Pp)) return 10;
            if ([160, 170].includes(Pp)) return 12;
        }
        if (Px <= 20) {
            if ([40, 50].includes(Pp)) return 1;
            if ([60, 70, 80, 90].includes(Pp)) return 2;
            if ([100, 110, 120].includes(Pp)) return 4;
            if ([130, 140, 150, 160, 170].includes(Pp)) return 6;
        }
        return 1;
    }

    if (loai_xe === "Xe bánh xích") {
        if ([60, 70, 80].includes(Pp)) return 1;
        if ([90, 100, 110, 120, 130].includes(Pp)) return 2;
        if ([140, 150, 160, 170].includes(Pp)) return 3;
    }

    if (loai_xe === "Xe kéo pháo") {
        if ([60, 70, 80, 90].includes(Pp)) return 2;
        if ([100, 110, 120, 130].includes(Pp)) return 4;
        if ([140, 150, 160, 170].includes(Pp)) return 6;
    }

    if (loai_xe === "Xe rơ mooc" || loai_xe === "BKKT khác") {
        return 1;
    }

    return 0;
}

document.getElementById("pha_calc").addEventListener("click", pha_calc);

function pha_calc() {
    let B = +document.getElementById("pha_B").value;
    let Vx = +document.getElementById("pha_Vx").value;
    let Vn = +document.getElementById("pha_Vn").value;
    let t = +document.getElementById("pha_t").value;
    let Pp = +document.getElementById("pha_Pp").value;
    let np = +document.getElementById("pha_np").value;

    let xe_rows = document.querySelectorAll("#pha_vehicle_box > div");

    let T1 = ((2 * B / Vx) * (1 + 0.3 * Vn) + t);
    let Kmax = Math.floor((1.5 * T1) / t);
    let Ttong = 0;

    let output = `Độ chếch: ${(B * Vn) / (Vx / 60)} m\n`;
    output += `Số phà tối đa hoạt động: ${Kmax}\n`;

    xe_rows.forEach(row => {
        let lx = row.querySelector(".pha_lx").value;
        let Px = +row.querySelector(".pha_px").value;
        let n = +row.querySelector(".pha_n").value;

        let nx = pha_tinh_nx(lx, Pp, Px);
        if (nx === 0) {
            alert(`${lx} ${Px}T không qua được phà ${Pp}T`);
            return;
        }

        let sochuyen = Math.ceil(n / nx);
        let T = (sochuyen / np) * T1;
        Ttong += T;

        output += `\n--- ${lx}, ${Px}T, SL: ${n} ---\n`;
        output += `T1 = ${T1.toFixed(2)} phút\n`;
        output += `Số chuyến = ${sochuyen}\n`;
        output += `Tổng = ${T.toFixed(2)} phút\n`;
    });

    output += `\nTỔNG THỜI GIAN: ${Ttong.toFixed(2)} phút`;

    document.getElementById("pha_result").innerText = output;
}


/* ============================================================
   TAB 2 — CẦU PMP
============================================================ */

const DISTANCE_PER_TYPE = {
    "xich": 50,
    "lop": 30,
    "romoc": 30
};

document.getElementById("cau_calc_T").addEventListener("click", cau_calc_T);
document.getElementById("cau_calc_Vx").addEventListener("click", cau_calc_Vx);

function cau_calc_T() {
    let type = +document.getElementById("cau_bridge_type").value;
    let Vx = +document.getElementById("cau_Vx").value;
    let n = +document.getElementById("cau_n").value;
    let Tyc = +document.getElementById("cau_Tyc").value;

    let qx = +document.getElementById("cau_q_xich").value;
    let wx = +document.getElementById("cau_w_xich").value;

    let ql = +document.getElementById("cau_q_lop").value;
    let wl = +document.getElementById("cau_w_lop").value;

    let qr = +document.getElementById("cau_q_romoc").value;
    let wr = +document.getElementById("cau_w_romoc").value;

    let total = qx + ql + qr;
    let L = (qx > 1 ? (qx - 1) * DISTANCE_PER_TYPE.xich : 0)
          + (ql > 1 ? (ql - 1) * DISTANCE_PER_TYPE.lop : 0)
          + (qr > 1 ? (qr - 1) * DISTANCE_PER_TYPE.romoc : 0);

    let T = (60 * (L / 1000)) / (n * Vx);

    let output = `Tổng xe: ${total}\nL = ${L} m\nT = ${T.toFixed(2)} phút`;

    if (Tyc > 0) {
        if (T <= Tyc) output += `\nĐẠT yêu cầu`;
        else output += `\nKHÔNG đạt yêu cầu`;
    }

    document.getElementById("cau_result").innerText = output;
}

function cau_calc_Vx() {
    let n = +document.getElementById("cau_n").value;
    let Tyc = +document.getElementById("cau_Tyc").value;

    let qx = +document.getElementById("cau_q_xich").value;
    let ql = +document.getElementById("cau_q_lop").value;
    let qr = +document.getElementById("cau_q_romoc").value;

    let L = (qx > 1 ? (qx - 1) * DISTANCE_PER_TYPE.xich : 0)
          + (ql > 1 ? (ql - 1) * DISTANCE_PER_TYPE.lop : 0)
          + (qr > 1 ? (qr - 1) * DISTANCE_PER_TYPE.romoc : 0);

    let Vx = (60 * (L / 1000)) / (n * Tyc);

    document.getElementById("cau_result").innerText =
        `L = ${L} m\nVx tối thiểu = ${Vx.toFixed(2)} km/h`;
}


/* ============================================================
   TAB 3 — VƯỢT SÔNG ĐỔ BỘ
============================================================ */

document.getElementById("db_calc").addEventListener("click", db_calc);

function db_calc() {
    let Bs = +document.getElementById("db_Bs").value;
    let VG = +document.getElementById("db_VG").value;
    let Vn = +document.getElementById("db_Vn").value;
    let t = +document.getElementById("db_t").value;

    let pt = [];
    let bkkt = [];

    for (let i = 0; i < 3; i++) {
        pt.push({
            loai: document.getElementById("db_pt_" + i).value,
            n: +document.getElementById("db_pt_n_" + i).value
        });

        bkkt.push({
            loai: document.getElementById("db_bkkt_" + i).value,
            n: +document.getElementById("db_bkkt_n_" + i).value
        });
    }

    let output = "";
    let TONG = 0;

    const loiPT = {
        "Phà GSP": "Xe bánh xích",
        "Xe PTS": ["Xe bánh lốp", "Pháo"],
        "Xe PTS có mooc PKP": "Xe kéo pháo"
    };

    for (let i = 0; i < 3; i++) {
        if (!pt[i].loai || !bkkt[i].loai) continue;

        let allow = loiPT[pt[i].loai];
        if (Array.isArray(allow)) {
            if (!allow.includes(bkkt[i].loai)) {
                alert(`${pt[i].loai} không chở được ${bkkt[i].loai}`);
                return;
            }
        } else {
            if (allow !== bkkt[i].loai) {
                alert(`${pt[i].loai} không chở được ${bkkt[i].loai}`);
                return;
            }
        }

        let T1 = ((2 * Bs / VG) * (1 + 0.3 * Vn) + t);
        let M = Math.ceil(bkkt[i].n / pt[i].n);
        let Ti = M * T1;
        TONG += Ti;

        output += `${pt[i].loai} chở ${bkkt[i].loai}:\n`;
        output += `T1 = ${T1.toFixed(2)} phút\n`;
        output += `Số chuyến = ${M}\n`;
        output += `Tổng = ${Ti.toFixed(2)} phút\n\n`;
    }

    output += `TỔNG THỜI GIAN = ${TONG.toFixed(2)} phút`;

    document.getElementById("db_result").innerText = output;
}


/* ============================================================
   TAB 4 — THIẾT KẾ CẦU PMP
============================================================ */

let tn_table = document.getElementById("tk_tn_table");
let hn_table = document.getElementById("tk_hn_table");

document.getElementById("tk_add_tn").addEventListener("click", () => addRow(tn_table));
document.getElementById("tk_add_hn").addEventListener("click", () => addRow(hn_table));

function addRow(table) {
    let row = document.createElement("tr");
    row.innerHTML = `
        <td><input type="number" class="tk_l"></td>
        <td><input type="number" class="tk_h"></td>
    `;
    table.appendChild(row);
}

function getRows(table) {
    let rows = [];
    table.querySelectorAll("tr").forEach(tr => {
        let l = tr.querySelector(".tk_l").value;
        let h = tr.querySelector(".tk_h").value;
        if (l && h) rows.push([+l, +h]);
    });
    return rows;
}

document.getElementById("tk_calc").addEventListener("click", tk_calc);

function tk_calc() {
    let B = +document.getElementById("tk_B").value;
    let V = +document.getElementById("tk_V").value;
    let mTN = +document.getElementById("tk_mTN").value;
    let mHN = +document.getElementById("tk_mHN").value;

    let tn = getRows(tn_table);
    let hn = getRows(hn_table);

    function findIntersection(points, caoDo) {
        for (let i = 0; i < points.length - 1; i++) {
            let [l1, h1] = points[i];
            let [l2, h2] = points[i + 1];

            if ((h1 - caoDo) * (h2 - caoDo) <= 0) {
                let ratio = (caoDo - h1) / (h2 - h1);
                let x = l1 + ratio * (l2 - l1);
                return Math.abs(x - points[0][0]);
            }
        }
        return null;
    }

    let lTN = findIntersection(tn, mTN);
    let lHN = findIntersection(hn, mHN);

    let Ltc = B - 4; // theo công thức gốc Python
    let l_dot_mo = 5.5;
    let l_dot_khoi = 6.75;
    let Lpn = Ltc - (2 * l_dot_mo);
    let so_dot = Math.round(Lpn / l_dot_khoi);

    let so_neoTL = V < 1 ? Math.ceil(so_dot / 3) :
                   V <= 2 ? Math.ceil(so_dot / 2) :
                   so_dot;

    let so_neoHL = Math.ceil(so_neoTL / 2);

    let output = "";

    output += `lTN = ${lTN} m\n`;
    output += `lHN = ${lHN} m\n`;
    output += `Ltc = ${Ltc} m\n`;
    output += `Số đốt = ${so_dot}\n`;
    output += `Neo thượng lưu = ${so_neoTL}\n`;
    output += `Neo hạ lưu = ${so_neoHL}\n`;

    document.getElementById("tk_result").innerText = output;
}
