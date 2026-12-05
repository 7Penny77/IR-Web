/* 
 * 教師授課分析 - 第一版
 * A：全校比較
 * B/C 的資料載入與共用資料層先保留接口，後續擴充。
 */

const ANALYSIS_DATA_PATH = './data/';
const analysisState = {
    data: {
        affairs: [],
        teachtime: [],
        salary: [],
        graduate: [],
        course: [],
        courseFulltime: [],
        courseAdjunctExclCoteach: [],
        courseAdjunctInclCoteach: [],
        adjunctSalary: [],
        salaryDistribution: []
    },
    loaded: false,
    teacherType: 'fulltime',
    filters: {
        years: null,       // null = 全部；[] = 不選任何項目
        colleges: null,
        departments: null
    },
    topic: 'teachtime',
    variable: '實際授課時數',
    stat: 'sum',
    unit: '時數',
    chartType: 'bar',
    axis: 'department',
    customNumerator: '',
    customDenominator: '',
    chart: null
};

const TOPICS = {
    teachtime: {
        label: '授課時數',
        units: ['時數', '人數'],
        variables: {
            '時數': [
                ['實際授課時數', '實際授課時數'],
                ['加權授課時數', '加權授課時數']
            ],
            '人數': [
                ['教師人數', '教師人數']
            ]
        }
    },
    graduate: {
        label: '學士班畢業學分',
        units: ['學分'],
        variables: {
            '學分': [
                ['系必修', '系必修'],
                ['院必修或外系開設列入系必修學分數', '院必修或外系開設列入系必修學分數'],
                ['系定選修', '系定選修'],
                ['通識共同必修', '通識共同必修'],
                ['其他（含自由選修）', '其他(含自由選修）'],
                ['總學分數', '總學分數']
            ]
        }
    },
    salary: {
        label: '教師鐘點費結構',
        units: ['時數', '人數'],
        variables: {
            '時數': [
                ['正課', '正課'],
                ['實習', '實習'],
                ['大班', '大班'],
                ['外語', '外語'],
                ['學年超支鐘點', '學年超支鐘點'],
                ['行政減授', '行政減授'],
                ['進修學士班折抵', '進修學士班折抵'],
                ['新進教師減授及返還', '新進教師減授及返還'],
                ['計畫類', '計畫類'],
                ['指導研究生', '指導研究生']
            ],
            '人數': [
                ['教師人數', '教師人數']
            ]
        }
    },
    salaryDistribution: {
        label: '全校教師鐘點費分布（不分系所）',
        units: ['時數'],
        variables: {
            '時數': [
                ['正課', '正課'],
                ['實習', '實習'],
                ['大班', '大班'],
                ['外語', '外語'],
                ['學年超支鐘點', '學年超支鐘點'],
                ['行政減授', '行政減授'],
                ['進修學士班折抵', '進修學士班折抵'],
                ['新進教師減授及返還', '新進教師減授及返還'],
                ['計畫類', '計畫類'],
                ['指導研究生', '指導研究生']
            ]
        }
    },
    course: {
        label: '開課現況',
        units: ['學分', '時數', '堂數'],
        variables: {
            '學分': [
                ['必修學分', '必修學分'],
                ['選修學分', '選修學分'],
                ['通識學分', '通識學分'],
                ['大一國文學分', '大一國文學分'],
                ['基礎學分', '基礎學分'],
                ['學分加總', '學分加總'],
                ['必修大班學分', '必修大班學分'],
                ['選修大班學分', '選修大班學分'],
                ['通識大班學分', '通識大班學分'],
                ['大一國文大班學分', '大一國文大班學分'],
                ['基礎大班學分', '基礎大班學分'],
                ['大班學分加總', '大班學分加總'],
                ['必修支援學分', '必修支援學分'],
                ['選修支援學分', '選修支援學分'],
                ['通識支援學分', '通識支援學分'],
                ['大一國文支援學分', '大一國文支援學分'],
                ['基礎支援學分', '基礎支援學分'],
                ['支援學分加總', '支援學分加總']
            ],
            '時數': [
                ['必修時數', '必修時數'],
                ['選修時數', '選修時數'],
                ['通識時數', '通識時數'],
                ['大一國文時數', '大一國文時數'],
                ['基礎時數', '基礎時數'],
                ['時數加總', '時數加總'],
                ['必修大班時數', '必修大班時數'],
                ['選修大班時數', '選修大班時數'],
                ['通識大班時數', '通識大班時數'],
                ['大一國文大班時數', '大一國文大班時數'],
                ['基礎大班時數', '基礎大班時數'],
                ['大班時數加總', '大班時數加總'],
                ['必修支援時數', '必修支援時數'],
                ['選修支援時數', '選修支援時數'],
                ['通識支援時數', '通識支援時數'],
                ['大一國文支援時數', '大一國文支援時數'],
                ['基礎支援時數', '基礎支援時數'],
                ['支援時數加總', '支援時數加總']
            ],
            '堂數': [
                ['必修課程數量', '必修堂數'],
                ['選修課程數量', '選修堂數'],
                ['通識課程數量', '通識堂數'],
                ['大一國文課程數量', '大一國文堂數'],
                ['基礎課程數量', '基礎堂數'],
                ['課程數量加總', '堂數加總'],
                ['必修大班課程數量', '必修大班堂數'],
                ['選修大班課程數量', '選修大班堂數'],
                ['通識大班課程數量', '通識大班堂數'],
                ['大一國文大班課程數量', '大一國文大班堂數'],
                ['基礎大班課程數量', '基礎大班堂數'],
                ['大班課程數量加總', '大班堂數加總'],
                ['必修支援課程數量', '必修支援堂數'],
                ['選修支援課程數量', '選修支援堂數'],
                ['通識支援課程數量', '通識支援堂數'],
                ['大一國文支援課程數量', '大一國文支援堂數'],
                ['基礎支援課程數量', '基礎支援堂數'],
                ['支援課程數量加總', '支援堂數加總']
            ]
        }
    }
};

const ADJUNCT_SALARY_FIELDS = [
    '正課', '實習', '大班', '遠距', '外語', '代課'
];
const ADJUNCT_SALARY_COLORS = ['#156178', '#5AB5BF', '#FED257', '#C6CCD1', '#FF8957', '#A53914'];

function analysisIsAdjunctIncl(teacherType = analysisState.teacherType) {
    return teacherType === 'adjunct_incl';
}

function analysisTopicVariables(topicKey, teacherType = analysisState.teacherType) {
    if (topicKey === 'salary' && analysisIsAdjunctIncl(teacherType)) {
        return {
            '時數': ADJUNCT_SALARY_FIELDS.map(field => [field, field]),
            '人數': [['教師人數', '教師人數'], ['實支教師數', '實支教師數']]
        };
    }
    return TOPICS[topicKey]?.variables || {};
}

function analysisUnique(values) {
    return [...new Set(values.filter(v => v !== undefined && v !== null && v !== ''))];
}

function analysisNumber(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
}

// 僅轉換畫面顯示文字；資料欄位名稱與內部運算鍵值維持原樣。
function analysisDisplayText(value) {
    return String(value ?? '')
        .replace(/課程數量/g, '課程數')
        .replace(/堂數/g, '課程數')
        .replace(/課程數量/g, '課程數')
        // 先統一所有「年度」，再消除可能出現的重複「學」；僅影響顯示文字。
        .replace(/年度/g, '學年度')
        .replace(/學學年度/g, '學年度');
}

function analysisTooltipSeriesLabel(value) {
    let label = analysisDisplayText(value);
    // 若資料集標籤本身已帶單位，移除尾端單位，避免 tooltip 顯示「小時 小時」或「人 人」。
    label = label.replace(/\s*(?:小時|人|學分|門)(?:\s*(?:小時|人|學分|門))*$/g, '').trim();
    return label;
}

function analysisDisplayUnit(unit) {
    return unit === '堂數' || unit === '課程數量' || unit === '課程數' ? '課程數' : analysisDisplayText(unit);
}

function analysisUnitLabelSuffix(unit) {
    if (unit === '人數' || unit === '教師人數') return ' 人';
    if (unit === '學分') return ' 學分';
    if (unit === '時數') return ' 小時';
    if (unit === '堂數' || unit === '課程數量' || unit === '課程數') return ' 門';
    return '';
}

function analysisFieldLabel(topic, field) {
    const unitMap = analysisTopicVariables(topic);
    for (const unit of Object.keys(unitMap)) {
        const hit = unitMap[unit].find(x => x[1] === field);
        if (hit) return analysisDisplayText(hit[0]);
    }
    return analysisDisplayText(field);
}

function analysisCollegeMap() {
    const map = {};
    analysisState.data.affairs.forEach(row => {
        if (row.系所 && row.學院) map[row.系所] = row.學院;
    });
    return map;
}

/*
 * 統一以 affairs.json 的「系所 → 學院」作為篩選用學院分類。
 * 這樣即使不同 JSON 的學院文字不同（例如「公院」與「公共事務學院」），
 * 前端仍使用同一套學院篩選。
 */
function analysisNormalizeRows(topic, useSelectedCourseVariant = false, teacherTypeOverride = null) {
    const effectiveTeacherType = teacherTypeOverride || analysisState.teacherType;
    let rows = topic === 'salary' && analysisIsAdjunctIncl(effectiveTeacherType)
        ? (analysisState.data.adjunctSalary || [])
        : topic === 'salaryDistribution'
            ? (analysisState.data.salaryDistribution || [])
            : (analysisState.data[topic] || []);
    if (topic === 'course' && useSelectedCourseVariant) {
        const courseKey = {
            fulltime: 'courseFulltime',
            adjunct_excl: 'courseAdjunctExclCoteach',
            adjunct_incl: 'courseAdjunctInclCoteach'
        }[teacherTypeOverride || analysisState.teacherType] || 'courseFulltime';
        rows = analysisState.data[courseKey] || [];
    }
    const collegeMap = analysisCollegeMap();

    return rows.map(row => {
        // graduate.json 目前仍可能使用「單位」欄位；前端統一轉成「系所」。
        // 其他資料集則直接使用「系所」。
        const department = row.系所 || row.單位 || '';
        const normalized = {
            ...row,
            系所: department,
            __college: collegeMap[department] || row.學院 || '',
            // 全校比較使用新開課資料中的實際學年度；各系所分析與檢視資料沿用既有 course.json。
            __year: topic === 'course' && !useSelectedCourseVariant
                ? 114
                : Number(topic === 'salary' && analysisIsAdjunctIncl(effectiveTeacherType) ? row.學年度 : row.年度)
        };

        return normalized;
    });
}

async function loadAnalysisData() {
    if (analysisState.loaded) return;

    const files = {
        affairs: 'affairs.json',
        teachtime: 'teachtime.json',
        salary: 'salary.json',
        graduate: 'graduate.json',
        course: 'course.json',
        courseFulltime: 'course_fulltime.json',
        courseAdjunctExclCoteach: 'course_adjunct_excl_coteach.json',
        courseAdjunctInclCoteach: 'course_adjunct_incl_coteach.json',
        adjunctSalary: 'adjunct_salary.json',
        salaryDistribution: 'salary_distribution.json'
    };

    try {
        const entries = await Promise.all(
            Object.entries(files).map(async ([key, file]) => {
                const response = await fetch(`${ANALYSIS_DATA_PATH}${file}`);
                if (!response.ok) throw new Error(`${file} 載入失敗：${response.status}`);
                return [key, await response.json()];
            })
        );

        entries.forEach(([key, value]) => {
            analysisState.data[key] = Array.isArray(value) ? value : [];
        });

        analysisState.loaded = true;
        populateAnalysisFilters();
        renderAnalysisControls();
        updateAnalysis();
    } catch (error) {
        console.error(error);
        const status = document.getElementById('analysis-load-status');
        if (status) {
            status.textContent = `資料載入失敗：${error.message}`;
            status.className = 'text-sm text-red-600';
        }
    }
}

function populateAnalysisFilters() {
    const allRows = [
        ...analysisNormalizeRows('teachtime'),
        ...analysisNormalizeRows('salary'),
        ...analysisNormalizeRows('graduate'),
        ...analysisNormalizeRows('course', true)
    ];

    const years = analysisUnique(allRows.map(r => r.__year)).sort((a, b) => b - a);
    const colleges = analysisUnique(analysisState.data.affairs.map(r => r.學院));
    const departments = analysisUnique(analysisState.data.affairs.map(r => r.系所));

    analysisState.filters.years = years;
    analysisState.filters.colleges = colleges;
    analysisState.filters.departments = departments;

    renderCheckboxGroup('analysis-year-options', years, 'year', years || []);
    renderCheckboxGroup('analysis-college-options', colleges, 'college', colleges || []);
    updateDepartmentFilter();
    updateFilterSummary();
}

function renderCheckboxGroup(containerId, values, type, selectedValues) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = values.map(value => {
        const checked = selectedValues.includes(value) ? 'checked' : '';
        const id = `analysis-${type}-${String(value).replace(/[^\w\u4e00-\u9fff-]/g, '_')}`;
        return `
            <label class="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 cursor-pointer text-sm">
                <input type="checkbox" value="${escapeHtml(String(value))}" ${checked}
                       class="analysis-filter-${type} accent-[var(--ntpu-blue)]"
                       onchange="analysisFilterChanged('${type}')">
                <span>${escapeHtml(String(value))}</span>
            </label>`;
    }).join('');
}

function getCheckedValues(className) {
    return [...document.querySelectorAll(`.${className}:checked`)].map(el => {
        const value = el.value;
        return /^\d+$/.test(value) ? Number(value) : value;
    });
}

function analysisFilterChanged(type) {
    if (type === 'year') analysisState.filters.years = getCheckedValues('analysis-filter-year');
    if (type === 'college') analysisState.filters.colleges = getCheckedValues('analysis-filter-college');
    if (type === 'department') analysisState.filters.departments = getCheckedValues('analysis-filter-department');

    if (type === 'college') updateDepartmentFilter();

    updateFilterSummary();
    updateAnalysis();
}

function updateDepartmentFilter() {
    const selectedColleges = analysisState.filters.colleges;
    const allDepartments = analysisState.data.affairs
        .filter(r => selectedColleges === null || selectedColleges.includes(r.學院))
        .map(r => r.系所);

    const departments = analysisUnique(allDepartments);

    if (analysisState.filters.departments === null) {
        analysisState.filters.departments = departments;
    } else {
        analysisState.filters.departments =
            analysisState.filters.departments.filter(d => departments.includes(d));
    }

    renderCheckboxGroup(
        'analysis-department-options',
        departments,
        'department',
        analysisState.filters.departments || []
    );
    const count = document.getElementById('analysis-department-count');
    if (count) count.textContent = `已選 ${analysisState.filters.departments.length} 個系所`;
}

function selectAllAnalysisFilters(type, selectAll = true) {
    if (type === 'year') {
        analysisState.filters.years = selectAll
            ? analysisUnique(analysisState.data.teachtime.map(r => Number(r.年度))).sort((a,b) => b-a)
            : [];
        renderCheckboxGroup('analysis-year-options',
            analysisUnique(analysisState.data.teachtime.map(r => Number(r.年度))).sort((a,b) => b-a),
            'year', analysisState.filters.years);
    }

    if (type === 'college') {
        analysisState.filters.colleges = selectAll
            ? analysisUnique(analysisState.data.affairs.map(r => r.學院))
            : [];
        renderCheckboxGroup('analysis-college-options',
            analysisUnique(analysisState.data.affairs.map(r => r.學院)),
            'college', analysisState.filters.colleges);
        updateDepartmentFilter();
    }

    if (type === 'department') {
        const available = analysisState.data.affairs
            .filter(r => analysisState.filters.colleges === null || analysisState.filters.colleges.includes(r.學院))
            .map(r => r.系所);
        analysisState.filters.departments = selectAll ? analysisUnique(available) : [];
        renderCheckboxGroup('analysis-department-options',
            analysisUnique(available), 'department', analysisState.filters.departments);
    }

    updateFilterSummary();
    updateAnalysis();
}

function updateFilterSummary() {
    const el = document.getElementById('analysis-filter-summary');
    if (!el) return;

    const allYears = analysisUnique(analysisState.data.teachtime.map(r => Number(r.年度)));
    const allColleges = analysisUnique(analysisState.data.affairs.map(r => r.學院));
    const allDepartments = analysisUnique(analysisState.data.affairs.map(r => r.系所));

    const label = (selected, all, unit) => {
        if (selected === null) return `全部${unit}`;
        if (selected.length === 0) return `0 ${unit}`;
        if (selected.length === all.length) return `全部${unit}`;
        return `${selected.length} ${unit}`;
    };

    el.textContent = `${label(analysisState.filters.years, allYears, '學年度')}・${label(analysisState.filters.colleges, allColleges, '學院')}・${label(analysisState.filters.departments, allDepartments, '系所')}`;
}

function renderAnalysisControls() {
    const topicSelect = document.getElementById('analysis-topic');
    if (!topicSelect) return;

    const allowedTopics = analysisState.teacherType === 'fulltime'
        ? Object.entries(TOPICS)
        : analysisIsAdjunctIncl()
            ? Object.entries(TOPICS).filter(([key]) => key === 'salary' || key === 'graduate' || key === 'course')
            : Object.entries(TOPICS).filter(([key]) => key === 'graduate' || key === 'course');
    topicSelect.innerHTML = allowedTopics.map(([key, topic]) => {
        const label = key === 'course'
            ? ({
                fulltime: '專任教師開課現況',
                adjunct_excl: '兼任開課現況（排除合授）',
                adjunct_incl: '兼任開課現況（包含合授）'
            }[analysisState.teacherType] || topic.label)
            : topic.label;
        return `<option value="${key}">${label}</option>`;
    }).join('');

    if (!allowedTopics.some(([key]) => key === analysisState.topic)) {
        analysisState.topic = analysisState.teacherType === 'fulltime'
            ? 'teachtime'
            : analysisIsAdjunctIncl() ? 'salary' : 'course';
    }
    topicSelect.value = analysisState.topic;

    updateUnitOptions();
    updateVariableOptions();
    updateStatOptions();
    updateAxisOptions();
    updateCustomOptions();
}

function updateVariableOptions() {
    const select = document.getElementById('analysis-variable');
    if (!select) return;

    const variables = analysisTopicVariables(analysisState.topic)[analysisState.unit] || [];

    select.innerHTML = variables.map(([label, field]) =>
        `<option value="${escapeHtml(field)}">${escapeHtml(analysisDisplayText(label))}</option>`
    ).join('');

    if (!variables.some(v => v[1] === analysisState.variable)) {
        analysisState.variable = variables[0]?.[1] || '';
    }
    select.value = analysisState.variable;
}

function updateStatOptions() {
    const select = document.getElementById('analysis-stat');
    if (!select) return;

    const options = analysisState.topic === 'salary' && analysisIsAdjunctIncl()
        ? [
            ['sum', '加總'],
            ['average', '平均（教師人數）'],
            ['average_paid', '平均（實支教師數）'],
            ['share', '占比'],
            ['custom', '自定義']
        ]
        : [
            ['sum', '加總'],
            ['average', '平均'],
            ['share', '占比'],
            ['custom', '自定義']
        ];

    if (!options.some(([value]) => value === analysisState.stat)) analysisState.stat = 'sum';
    select.innerHTML = options.map(([value, label]) =>
        `<option value="${value}">${label}</option>`
    ).join('');
    select.value = analysisState.stat;
}

function updateUnitOptions() {
    const select = document.getElementById('analysis-unit');
    if (!select) return;

    const units = TOPICS[analysisState.topic].units;
    select.innerHTML = units.map(unit => {
        const displayUnit = analysisDisplayText(unit);
        return `<option value="${escapeHtml(unit)}">${escapeHtml(displayUnit)}</option>`;
    }).join('');

    if (!units.includes(analysisState.unit)) analysisState.unit = units[0];
    select.value = analysisState.unit;
}

function updateAxisOptions() {
    const select = document.getElementById('analysis-axis');
    if (!select) return;
    select.innerHTML = `
        <option value="department">系所</option>
        <option value="year">學年度</option>
    `;
    select.value = analysisState.axis;
}

function updateCustomOptions() {
    const num = document.getElementById('analysis-custom-numerator');
    const den = document.getElementById('analysis-custom-denominator');
    if (!num || !den) return;

    const topic = TOPICS[analysisState.topic];
    let fields = analysisUnique((analysisTopicVariables(analysisState.topic)[analysisState.unit] || []).map(v => v[1]));

    // 自定義保留常用分母：教師人數；專任 salary 另保留學年超支鐘點。
    if (analysisState.topic === 'teachtime' || analysisState.topic === 'salary' || analysisState.topic === 'course') {
        fields = analysisUnique([...fields, '教師人數']);
    }
    if (analysisState.topic === 'salary' && analysisIsAdjunctIncl()) {
        fields = analysisUnique([...fields, '實支教師數']);
    }
    if (analysisState.topic === 'salary' && !analysisIsAdjunctIncl()) fields = analysisUnique([...fields, '學年超支鐘點']);

    const options = fields.map(field =>
        `<option value="${escapeHtml(field)}">${escapeHtml(analysisFieldLabel(analysisState.topic, field))}</option>`
    ).join('');

    num.innerHTML = options;
    den.innerHTML = options;

    if (!fields.includes(analysisState.customNumerator)) analysisState.customNumerator = fields[0] || '';
    if (!fields.includes(analysisState.customDenominator)) {
        const preferred = analysisState.topic === 'course'
            ? (analysisState.unit === '學分' ? '學分加總' : analysisState.unit === '時數' ? '時數加總' : '堂數加總')
            : analysisState.topic === 'salary'
                ? '學年超支鐘點'
                : fields.find(f => f === '總學分數') || fields.find(f => f.includes('加總')) || fields[0] || '';
        analysisState.customDenominator = preferred;
    }

    num.value = analysisState.customNumerator;
    den.value = analysisState.customDenominator;
}

function analysisTeacherTypeChanged() {
    analysisState.teacherType = document.getElementById('analysis-teacher-type')?.value || 'fulltime';
    renderAnalysisControls();
    updateAnalysis();
}

function analysisTopicChanged() {
    analysisState.topic = document.getElementById('analysis-topic').value;

    const units = TOPICS[analysisState.topic].units;
    analysisState.unit = units[0];

    updateUnitOptions();
    updateVariableOptions();
    updateStatOptions();
    updateCustomOptions();
    updateSpecialAnalysisControls();
    updateAnalysis();
}

function analysisUnitChanged() {
    analysisState.unit = document.getElementById('analysis-unit').value;
    updateVariableOptions();
    updateCustomOptions();
    updateAnalysis();
}

function analysisVariableChanged() {
    analysisState.variable = document.getElementById('analysis-variable').value;
    if ((analysisState.variable === '教師人數' || analysisState.variable === '實支教師數') &&
        TOPICS[analysisState.topic].units.includes('人數')) {
        analysisState.unit = '人數';
        updateUnitOptions();
        updateVariableOptions();
        updateCustomOptions();
    }
    updateAnalysis();
}

function analysisStatChanged() {
    analysisState.stat = document.getElementById('analysis-stat').value;
    const customBox = document.getElementById('analysis-custom-box');
    if (customBox) customBox.classList.toggle('hidden', analysisState.stat !== 'custom');
    updateAnalysis();
}

function analysisCustomChanged() {
    analysisState.customNumerator = document.getElementById('analysis-custom-numerator').value;
    analysisState.customDenominator = document.getElementById('analysis-custom-denominator').value;
    updateAnalysis();
}

function analysisChartTypeChanged() {
    analysisState.chartType = document.getElementById('analysis-chart-type').value;
    updateAnalysis();
}

function analysisAxisChanged() {
    analysisState.axis = document.getElementById('analysis-axis').value;
    updateAnalysis();
}

function getFilteredRows(topic) {
    const rows = analysisNormalizeRows(topic, topic === 'course');
    const { years, colleges, departments } = analysisState.filters;

    return rows.filter(row => {
        const yearOK = years === null || years.includes(row.__year);
        if (topic === 'salaryDistribution') return yearOK;
        const collegeOK = colleges === null || colleges.includes(row.__college);
        const departmentOK = departments === null || departments.includes(row.系所);
        return yearOK && collegeOK && departmentOK;
    });
}

function findDenominatorField(topic, unit) {
    if (topic === 'course') {
        return unit === '學分' ? '學分加總' : unit === '時數' ? '時數加總' : '堂數加總';
    }
    if (topic === 'graduate') return '總學分數';
    if (topic === 'teachtime') return null;
    if (topic === 'salary') return '學年超支鐘點';
    return null;
}

const SALARY_SHARE_FIELDS = [
    '正課', '實習', '大班', '外語',
    '行政減授', '進修學士班折抵', '新進教師減授及返還',
    '計畫類', '指導研究生'
];

function aggregateRows(rows, field, stat, topic, unit) {
    const groups = new Map();

    rows.forEach(row => {
        const key = `${row.__year}|||${row.系所}`;
        if (!groups.has(key)) {
            groups.set(key, {
                年度: row.__year,
                系所: row.系所,
                學院: row.__college,
                valueRows: []
            });
        }
        groups.get(key).valueRows.push(row);
    });

    return [...groups.values()].map(group => {
        const sourceRows = group.valueRows;
        const sum = sourceRows.reduce((acc, row) => acc + analysisNumber(row[field]), 0);

        let value = sum;
        let denominator = null;

        if (stat === 'average' || stat === 'average_paid') {
            const denominatorField = stat === 'average_paid' ? '實支教師數' : '教師人數';
            denominator = sourceRows.reduce((acc, row) => acc + analysisNumber(row[denominatorField]), 0);
            value = denominator ? sum / denominator : null;
        } else if (stat === 'share') {
            const denominatorField = findDenominatorField(topic, unit);
            if (topic === 'teachtime') {
                // 授課時數的占比：以同一學年度、目前篩選範圍內的該變數總量為分母。
                denominator = rows
                    .filter(row => row.__year === group.年度)
                    .reduce((acc, row) => acc + analysisNumber(row[field]), 0);
            } else if (topic === 'salary') {
                const shareFields = analysisIsAdjunctIncl()
                    ? ADJUNCT_SALARY_FIELDS
                    : SALARY_SHARE_FIELDS;
                denominator = sourceRows.reduce((acc, row) =>
                    acc + shareFields.reduce((inner, f) => inner + analysisNumber(row[f]), 0), 0);
            } else {
                denominator = sourceRows.reduce((acc, row) => acc + analysisNumber(row[denominatorField]), 0);
            }
            value = denominator ? (sum / denominator) * 100 : null;
        } else if (stat === 'custom') {
            const numerator = analysisState.customNumerator;
            const denominatorField = analysisState.customDenominator;
            const numeratorSum = sourceRows.reduce((acc, row) => acc + analysisNumber(row[numerator]), 0);
            const denominatorSum = sourceRows.reduce((acc, row) => acc + analysisNumber(row[denominatorField]), 0);
            denominator = denominatorSum;
            value = denominatorSum ? (numeratorSum / denominatorSum) * 100 : null;
        }

        return {
            年度: group.年度,
            系所: group.系所,
            學院: group.學院,
            value,
            denominator
        };
    }).filter(row => row.value !== null && Number.isFinite(row.value));
}

function buildChartModel(rows) {
    const axis = analysisState.axis;
    const categories = analysisUnique(rows.map(r => axis === 'year' ? r.年度 : r.系所))
        .sort((a, b) => {
            if (axis === 'year') return Number(a) - Number(b);
            return String(a).localeCompare(String(b), 'zh-Hant');
        });

    const groups = axis === 'year'
        ? analysisUnique(rows.map(r => r.系所))
        : analysisUnique(rows.map(r => r.年度)).sort((a, b) => Number(a) - Number(b));

    // 使用正規化後的字串鍵值對應類別與系列，避免年度為 number/string 時
    // 因嚴格相等判斷失敗而讓橫條圖／長條圖出現空值或錯誤對應。
    const rowByPair = new Map();
    rows.forEach(row => {
        const category = axis === 'year' ? row.年度 : row.系所;
        const group = axis === 'year' ? row.系所 : row.年度;
        rowByPair.set(`${String(category)}|||${String(group)}`, row);
    });

    const datasets = groups.map(group => {
        const data = categories.map(category => {
            const row = rowByPair.get(`${String(category)}|||${String(group)}`);
            return row ? row.value : null;
        });

        return {
            label: String(group),
            data
        };
    });

    return { categories, datasets };
}

function analysisUnitSuffix() {
    if (analysisState.stat === 'share' || analysisState.stat === 'custom') return '%';
    if (analysisState.variable === '教師人數' || analysisState.variable === '實支教師數' || analysisState.unit === '人數') return ' 人';
    if (analysisState.unit === '學分') return ' 學分';
    if (analysisState.unit === '時數') return ' 小時';
    if (analysisState.unit === '堂數' || analysisState.unit === '課程數量' || analysisState.unit === '課程數') return ' 門';
    if (analysisState.topic === 'teachtime' || analysisState.topic === 'salary') return ' 小時';
    return '';
}

function formatAnalysisValue(value) {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    const digits = Math.abs(value % 1) < 0.000001 ? 0 : 2;
    return `${Number(value).toLocaleString('zh-TW', {
        minimumFractionDigits: digits,
        maximumFractionDigits: 4
    })}${analysisUnitSuffix()}`;
}

function analysisTitle() {
    const topic = analysisState.topic === 'course'
        ? ({
            fulltime: '專任教師開課現況',
            adjunct_excl: '兼任開課現況（排除合授）',
            adjunct_incl: '兼任開課現況（包含合授）'
        }[analysisState.teacherType] || TOPICS.course.label)
        : TOPICS[analysisState.topic].label;
    if (analysisState.stat === 'custom') {
        return `${topic}｜${analysisFieldLabel(analysisState.topic, analysisState.customNumerator)} ÷ ${analysisFieldLabel(analysisState.topic, analysisState.customDenominator)}`;
    }
    return `${topic}｜${analysisFieldLabel(analysisState.topic, analysisState.variable)}｜${{
        sum: '加總',
        average: analysisState.topic === 'salary' && analysisIsAdjunctIncl() ? '平均（教師人數）' : '平均',
        average_paid: '平均（實支教師數）',
        share: '占比'
    }[analysisState.stat]}`;
}

function analysisMedian(values) {
    if (!values.length) return null;
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return sorted.length % 2
        ? sorted[middle]
        : (sorted[middle - 1] + sorted[middle]) / 2;
}

// 僅供「全校比較」主圖使用：依目前篩選與統計後的資料繪製平均值／中位數參考線。
const analysisReferenceLinesPlugin = {
    id: 'analysisReferenceLines',
    afterDraw(chart, args, options) {
        // Chart.js 可能傳入空物件作為 options；優先讀取目前圖表設定，避免參考線插件直接 return。
        const pluginOptions = chart.options?.plugins?.analysisReferenceLines || options;
        if (!pluginOptions || !Number.isFinite(pluginOptions.mean) || !Number.isFinite(pluginOptions.median)) return;
        options = pluginOptions;

        const chartArea = chart.chartArea;
        const isHorizontal = options.isHorizontal === true;
        const valueScale = chart.scales[isHorizontal ? 'x' : 'y'];
        if (!chartArea || !valueScale) return;

        const ctx = chart.ctx;
        const lines = [
            { value: options.mean, color: '#0f766e' },
            { value: options.median, color: '#c2410c' }
        ];

        ctx.save();

        // 先計算參考線位置，避免平均數與中位數接近時標籤重疊。
        const visibleLines = lines.map(line => ({
            ...line,
            pixel: valueScale.getPixelForValue(line.value)
        })).filter(line => {
            if (!Number.isFinite(line.pixel)) return false;
            return isHorizontal
                ? line.pixel >= chartArea.left && line.pixel <= chartArea.right
                : line.pixel >= chartArea.top && line.pixel <= chartArea.bottom;
        });

        visibleLines.forEach(line => {
            ctx.beginPath();
            ctx.setLineDash([6, 4]);
            ctx.lineWidth = 2;
            ctx.strokeStyle = line.color;
            if (isHorizontal) {
                ctx.moveTo(line.pixel, chartArea.top);
                ctx.lineTo(line.pixel, chartArea.bottom);
            } else {
                ctx.moveTo(chartArea.left, line.pixel);
                ctx.lineTo(chartArea.right, line.pixel);
            }
            ctx.stroke();
            ctx.setLineDash([]);
        });

        // 平均數與中位數只繪製參考線；文字改由圖表外部圖例呈現。

        ctx.restore();
    }
};

function updateChart(rows) {
    const canvas = document.getElementById('analysis-chart');
    const empty = document.getElementById('analysis-chart-empty');
    if (!canvas || !window.Chart) return;

    const model = buildChartModel(rows);

    if (analysisState.chart) {
        analysisState.chart.destroy();
        analysisState.chart = null;
    }

    if (!model.categories.length) {
        canvas.classList.add('hidden');
        empty?.classList.remove('hidden');
        return;
    }

    canvas.classList.remove('hidden');
    empty?.classList.add('hidden');

    const isHorizontal = analysisState.chartType === 'horizontalBar';
    const type = analysisState.chartType === 'line' ? 'line' : 'bar';
    const selectedValues = rows
        .map(row => Number(row.value))
        .filter(value => Number.isFinite(value));
    const meanValue = selectedValues.length
        ? selectedValues.reduce((sum, value) => sum + value, 0) / selectedValues.length
        : null;
    const medianValue = analysisMedian(selectedValues);

    const wrapper = document.getElementById('analysis-chart-wrapper');
    const inner = document.getElementById('analysis-chart-inner');
    const shouldScrollX = !isHorizontal && (type === 'bar' || type === 'line');
    const chartViewportHeight = 545;
    const chartContentHeight = isHorizontal ? Math.max(420, model.categories.length * 60) : 520;
    if (wrapper && inner) {
        const viewportWidth = wrapper.clientWidth || 800;
        const categoryWidth = model.categories.reduce((total, category) =>
            total + Math.max(120, String(category).length * 16 + 42), 0);
        // 直條圖／折線圖依類別數配置寬度；橫條圖則固定可視高度，內容超出時垂直捲動。
        const chartContentWidth = shouldScrollX ? categoryWidth + 24 : viewportWidth;
        inner.style.width = `${Math.max(viewportWidth, chartContentWidth)}px`;
        inner.style.minWidth = `${Math.max(viewportWidth, chartContentWidth)}px`;
        inner.style.flex = '0 0 auto';
        inner.style.height = `${chartContentHeight}px`;
        wrapper.style.height = `${chartViewportHeight}px`;
        wrapper.style.overflowX = shouldScrollX && chartContentWidth > viewportWidth ? 'auto' : 'hidden';
        wrapper.style.overflowY = isHorizontal && chartContentHeight > chartViewportHeight ? 'auto' : 'hidden';
        canvas.style.display = 'block';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.maxHeight = 'none';
    }

    analysisState.chart = new Chart(canvas.getContext('2d'), {
        type,
        plugins: [analysisReferenceLinesPlugin],
        data: {
            labels: model.categories.map(String),
            datasets: model.datasets.map(dataset => ({
                ...dataset,
                borderWidth: 2,
                tension: 0.25,
                fill: false,
                maxBarThickness: 20
            }))
        },
        options: {
    responsive: true,
    maintainAspectRatio: false,
            layout: {
                padding: { right: 8, left: 8, top: 8 }
            },
            indexAxis: isHorizontal ? 'y' : 'x',
            interaction: {
                mode: 'index',
                intersect: false,
                // 橫條圖以 y 軸（每一列的垂直位置）判斷資料索引。
                axis: isHorizontal ? 'y' : 'x'
            },
            plugins: {
                // 圖例改由畫布外的 HTML 區塊呈現，避免被圖表容器的水平捲軸遮住。
                legend: { display: false },
                analysisReferenceLines: {
                    mean: meanValue,
                    median: medianValue,
                    isHorizontal
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    axis: isHorizontal ? 'y' : 'x',
                    callbacks: {
                        title: items => items.length ? analysisDisplayText(items[0].label) : '',
                        label: context => `${analysisTooltipSeriesLabel(context.dataset.label)}: ${formatAnalysisValue(isHorizontal ? context.parsed.x : context.parsed.y)}`
                    }
                }
            },
            scales: {
                x: {
                    type: isHorizontal ? 'linear' : 'category',
                    stacked: false,
                    title: {
                        display: true,
                        text: isHorizontal ? '數值' : (analysisState.axis === 'year' ? '學年度' : '系所')
                    },
                    ticks: {
                        callback: function(value) {
                            // category scale 的 value 是內部索引；必須透過 scale 取得真正類別標籤。
                            if (isHorizontal) return analysisDisplayText(value);
                            return analysisDisplayText(this.getLabelForValue(value));
                        }
                    }
                },
                y: {
                    type: isHorizontal ? 'category' : 'linear',
                    stacked: false,
                    title: {
                        display: true,
                        text: isHorizontal ? (analysisState.axis === 'year' ? '學年度' : '系所') : '數值'
                    },
                    ticks: {
                        callback: function(value) {
                            if (!isHorizontal) return analysisDisplayText(value);
                            // 橫條圖的 y 軸是 category scale，使用 scale label 而不是索引數字。
                            return analysisDisplayText(this.getLabelForValue(value));
                        }
                    }
                }
            },
            onClick: (_, elements) => {
                if (!elements.length || analysisState.axis !== 'department') return;
                const index = elements[0].index;
                const department = model.categories[index];
                if (department) openDepartmentAnalysis(department);
            }
        }
    });

    // 圖例放在捲動容器外；資料系列圖例在前，平均數／中位數參考線圖例固定接在右側。
    const externalLegend = document.getElementById('analysis-chart-legend');
    if (externalLegend) {
        const datasetLegend = model.datasets.length > 1 ? model.datasets.map((dataset, index) => {
            const style = analysisState.chart.getDatasetMeta(index)?.controller?.getStyle?.() || {};
            const color = Array.isArray(style.backgroundColor) ? style.backgroundColor[0] : (style.backgroundColor || style.borderColor || '#64748b');
            return `<span class="inline-flex items-center gap-2 mr-4 mb-2 text-sm text-gray-700"><span class="inline-block w-3 h-3 rounded-sm border border-gray-300" style="background:${escapeHtml(String(color))}"></span><span>${escapeHtml(analysisDisplayText(dataset.label))}</span></span>`;
        }).join('') : '';
        const referenceLegend = Number.isFinite(meanValue) && Number.isFinite(medianValue)
            ? `<span class="inline-flex items-center gap-2 mr-4 mb-2 text-sm text-gray-700"><span class="inline-block w-5 border-t-2 border-dashed" style="border-color:#0f766e"></span><span>平均數：${escapeHtml(formatAnalysisValue(meanValue))}</span></span><span class="inline-flex items-center gap-2 mr-4 mb-2 text-sm text-gray-700"><span class="inline-block w-5 border-t-2 border-dashed" style="border-color:#c2410c"></span><span>中位數：${escapeHtml(formatAnalysisValue(medianValue))}</span></span>`
            : '';
        const legendItems = datasetLegend + referenceLegend;
        externalLegend.innerHTML = legendItems;
        externalLegend.classList.toggle('hidden', !legendItems);
    }
}

function updateAnalysisTable(rows) {
    const head = document.getElementById('analysis-table-head');
    const body = document.getElementById('analysis-table-body');
    if (!head || !body) return;

    head.innerHTML = `
        <tr>
            <th class="px-4 py-3">學年度</th>
            <th class="px-4 py-3">學院</th>
            <th class="px-4 py-3">系所</th>
            <th class="px-4 py-3 text-right">${escapeHtml(analysisState.stat === 'custom' ? '分析值' : analysisFieldLabel(analysisState.topic, analysisState.variable))}</th>
        </tr>`;

    const sorted = [...rows].sort((a, b) =>
        Number(a.年度) - Number(b.年度) ||
        String(a.系所).localeCompare(String(b.系所), 'zh-Hant')
    );

    body.innerHTML = sorted.map(row => `
        <tr class="border-t border-gray-100 hover:bg-gray-50">
            <td class="px-4 py-3">${escapeHtml(String(row.年度))}</td>
            <td class="px-4 py-3">${escapeHtml(String(row.學院 || ''))}</td>
            <td class="px-4 py-3">
                <button type="button" class="text-ntpuBlue hover:text-blue-800 hover:underline font-semibold"
                        onclick="openDepartmentAnalysis(${JSON.stringify(row.系所)})">
                    ${escapeHtml(String(row.系所))}
                </button>
            </td>
            <td class="px-4 py-3 text-right font-medium">${formatAnalysisValue(row.value)}</td>
        </tr>
    `).join('');

    const count = document.getElementById('analysis-table-count');
    if (count) count.textContent = `共 ${sorted.length} 筆`;
}

function updateAnalysisMeta(rows) {
    const title = document.getElementById('analysis-chart-title');
    const desc = document.getElementById('analysis-chart-description');

    if (title) title.textContent = analysisTitle();

    if (desc) {
        const statText = analysisState.stat === 'sum'
            ? '加總'
            : analysisState.stat === 'average'
                ? '以教師人數為分母計算平均'
                : analysisState.stat === 'average_paid'
                    ? '以實支教師數為分母計算平均'
                    : analysisState.stat === 'share'
                        ? '以同一單位的總量計算占比'
                        : '依使用者設定的分子與分母計算比例';

        desc.textContent = `${statText}｜目前 ${rows.length} 筆學年度 × 系所資料`;
    }
}

window.addEventListener('resize', () => {
    if (analysisState.loaded) updateAnalysis();
});

// 全校鐘點費直方圖：使用線性數值 X 軸，讓平均數與中位數依原始鐘點值精確定位。
const salaryDistributionReferencePlugin = {
    id: 'salaryDistributionReference',
    afterDatasetsDraw(chart, args, options) {
        const mean = options?.mean;
        const median = options?.median;
        if (!Number.isFinite(mean) && !Number.isFinite(median)) return;
        const x = chart.scales?.x;
        const area = chart.chartArea;
        if (!x || !area) return;
        const ctx = chart.ctx;
        const entries = [
            { label: '平均數', value: mean, color: '#0f766e', y: area.top + 13 },
            { label: '中位數', value: median, color: '#c2410c', y: area.top + 31 }
        ].filter(item => Number.isFinite(item.value));
        ctx.save();
        entries.forEach(item => {
            // x 軸為 linear scale，直接以原始統計量轉換座標，不再換算類別索引。
            const pixel = x.getPixelForValue(item.value);
            if (!Number.isFinite(pixel) || pixel < area.left || pixel > area.right) return;
            ctx.beginPath();
            ctx.setLineDash([7, 5]);
            ctx.lineWidth = 2;
            ctx.strokeStyle = item.color;
            ctx.moveTo(pixel, area.top);
            ctx.lineTo(pixel, area.bottom);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = '600 11px "Microsoft JhengHei", sans-serif';
            ctx.textAlign = pixel > area.right - 105 ? 'right' : 'left';
            ctx.textBaseline = 'middle';
            const label = `${item.label} ${Number(item.value.toFixed(2))}`;
            const labelX = ctx.textAlign === 'right' ? pixel - 5 : pixel + 5;
            ctx.fillStyle = item.color;
            ctx.fillText(label, labelX, item.y);
        });
        ctx.restore();
    }
};

function updateSalaryDistributionAnalysis(rows) {
    const canvas = document.getElementById('analysis-chart');
    const empty = document.getElementById('analysis-chart-empty');
    if (!canvas || !window.Chart) return;

    const field = analysisState.variable;
    // rows 已經套用篩選；每一筆即為一位教師的原始鐘點數。
    const values = rows.map(row => {
        const raw = row[field];
        if (raw === null || raw === undefined || String(raw).trim() === '') return NaN;
        const parsed = Number(String(raw).replace(/,/g, '').trim());
        return Number.isFinite(parsed) ? parsed : NaN;
    }).filter(Number.isFinite);
    const meanValue = values.length
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : null;
    const medianValue = analysisMedian(values);

    const wrapper = document.getElementById('analysis-chart-wrapper');
    const inner = document.getElementById('analysis-chart-inner');
    const legend = document.getElementById('analysis-chart-legend');
    if (wrapper) {
        wrapper.style.width = '100%';
        wrapper.style.maxWidth = '100%';
        wrapper.style.overflowX = 'hidden';
        wrapper.style.overflowY = 'hidden';
    }
    if (inner) {
        inner.style.width = '100%';
        inner.style.minWidth = '0';
        inner.style.maxWidth = '100%';
        inner.style.flex = '1 1 auto';
    }
    canvas.style.width = '100%';
    canvas.style.maxWidth = '100%';
    if (legend) {
        legend.classList.add('hidden');
        legend.innerHTML = '';
    }
    if (analysisState.chart) {
        analysisState.chart.destroy();
        analysisState.chart = null;
    }

    const binWidth = 1;
    const min = values.length ? Math.floor(Math.min(...values) / binWidth) * binWidth : 0;
    const maxValue = values.length ? Math.max(...values) : 0;
    const binCount = values.length ? Math.max(1, Math.floor((maxValue - min) / binWidth) + 1) : 0;
    const counts = Array(binCount).fill(0);
    values.forEach(value => {
        const index = Math.max(0, Math.min(counts.length - 1, Math.floor((value - min) / binWidth)));
        counts[index] += 1;
    });
    const histogramData = counts.map((count, index) => ({
        x: min + (index + 0.5) * binWidth,
        y: count
    }));

    if (!values.length) {
        canvas.classList.add('hidden');
        empty?.classList.remove('hidden');
    } else {
        canvas.classList.remove('hidden');
        empty?.classList.add('hidden');
        analysisState.chart = new Chart(canvas.getContext('2d'), {
            type: 'bar',
            plugins: [salaryDistributionReferencePlugin],
            data: {
                datasets: [{
                    label: '教師人數',
                    data: histogramData,
                    backgroundColor: 'rgba(21, 97, 120, 0.75)',
                    borderColor: '#156178',
                    borderWidth: 1,
                    barPercentage: 1,
                    categoryPercentage: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                parsing: { xAxisKey: 'x', yAxisKey: 'y' },
                plugins: {
                    legend: { display: false },
                    salaryDistributionReference: {
                        mean: meanValue,
                        median: medianValue
                    },
                    tooltip: {
                        callbacks: {
                            title: items => {
                                if (!items.length) return '';
                                const center = Number(items[0].raw.x);
                                const lower = Number((center - binWidth / 2).toFixed(2));
                                const upper = Number((center + binWidth / 2).toFixed(2));
                                return `${lower}–${upper} 小時`;
                            },
                            label: context => `教師人數：${context.raw.y} 人`
                        }
                    }
                },
                scales: {
                    x: {
                        type: 'linear',
                        min,
                        max: min + binCount * binWidth,
                        title: { display: true, text: field },
                        ticks: {
                            stepSize: 1,
                            autoSkip: true,
                            maxTicksLimit: 18,
                            maxRotation: 0,
                            minRotation: 0
                        }
                    },
                    y: {
                        type: 'linear',
                        beginAtZero: true,
                        title: { display: true, text: '教師人數' },
                        ticks: { precision: 0 }
                    }
                }
            }
        });
    }

    const title = document.getElementById('analysis-chart-title');
    const desc = document.getElementById('analysis-chart-description');
    if (title) title.textContent = `${TOPICS.salaryDistribution.label}｜${field}`;
    const meanText = Number.isFinite(meanValue) ? formatAnalysisValue(meanValue) : '無資料';
    const medianText = Number.isFinite(medianValue) ? formatAnalysisValue(medianValue) : '無資料';
    if (desc) desc.textContent = `全校專任教師分布，不依系所分組；樣本數 ${values.length} 人，組距 1 小時；平均數：${meanText} 小時；中位數：${medianText} 小時。`;

    const head = document.getElementById('analysis-table-head');
    const body = document.getElementById('analysis-table-body');
    if (head) head.innerHTML = '<tr><th class="px-4 py-3">鐘點數區間（小時）</th><th class="px-4 py-3 text-right">教師人數</th></tr>';
    if (body) body.innerHTML = counts.map((count, index) => {
        const lower = min + index * binWidth;
        const upper = lower + binWidth;
        return `<tr class="border-t border-gray-100"><td class="px-4 py-3">${escapeHtml(`${lower}–${upper}`)}</td><td class="px-4 py-3 text-right">${count.toLocaleString('zh-TW')}</td></tr>`;
    }).join('');

    const status = document.getElementById('analysis-load-status');
    if (status) {
        status.textContent = `全校教師鐘點費分布｜${field}｜共 ${values.length} 位教師`;
        status.className = 'text-sm text-gray-500';
    }
}

function updateSpecialAnalysisControls() {
    const special = analysisState.topic === 'salaryDistribution';
    ['analysis-chart-type', 'analysis-axis', 'analysis-stat'].forEach(id => {
        const control = document.getElementById(id);
        const wrapper = control?.closest('div');
        if (wrapper) wrapper.classList.toggle('hidden', special);
    });
    ['analysis-college-options', 'analysis-department-options'].forEach(id => {
        const options = document.getElementById(id);
        if (options?.parentElement) options.parentElement.classList.toggle('hidden', special);
    });
    const customBox = document.getElementById('analysis-custom-box');
    if (customBox) customBox.classList.toggle('hidden', special || analysisState.stat !== 'custom');
}

function updateAnalysis() {
    if (!analysisState.loaded) return;

    const rows = getFilteredRows(analysisState.topic);
    updateSpecialAnalysisControls();
    if (analysisState.topic === 'salaryDistribution') {
        updateSalaryDistributionAnalysis(rows);
        updateSpecialAnalysisControls();
        return;
    }

    const resultRows = aggregateRows(
        rows,
        analysisState.stat === 'custom' ? analysisState.customNumerator : analysisState.variable,
        analysisState.stat,
        analysisState.topic,
        analysisState.unit
    );

    updateAnalysisMeta(resultRows);
    updateChart(resultRows);
    updateAnalysisTable(resultRows);

    const status = document.getElementById('analysis-load-status');
    if (status) {
        status.textContent = `資料已載入：${analysisState.topic}｜目前顯示 ${resultRows.length} 筆分析資料`;
        status.className = 'text-sm text-gray-500';
    }
}

function downloadAnalysisCSV() {
    const rows = getFilteredRows(analysisState.topic);
    const resultRows = aggregateRows(
        rows,
        analysisState.stat === 'custom' ? analysisState.customNumerator : analysisState.variable,
        analysisState.stat,
        analysisState.topic,
        analysisState.unit
    );

    const header = ['學年度', '學院', '系所', '數值'];
    const lines = [
        header,
        ...resultRows.map(row => [row.年度, row.學院, row.系所, row.value])
    ];

    const csv = '\uFEFF' + lines.map(row =>
        row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')
    ).join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `教師授課分析_${analysisState.topic}_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}

function openDepartmentAnalysis(department) {
    const page = document.getElementById('analysis-department');
    const select = document.getElementById('department-analysis-select');

    if (typeof switchAnalysisTab === 'function') switchAnalysisTab('department');
    if (select) {
        select.value = department;
        if (typeof loadDepartmentAnalysis === 'function') loadDepartmentAnalysis();
    }
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function initTeacherAnalysis() {
    if (!document.getElementById('analysis-school')) return;
    loadAnalysisData();
}


// 各系所分析區塊 2–11：提供圖表放大與 PNG 匯出。
const DEPARTMENT_EXPAND_CHARTS = [
    ['department-teachtime-chart', '2. 歷年授課時數'],
    ['department-excess-hours-chart', '3. 歷年超支鐘點'],
    ['department-salary-distribution-chart', '4. 超支鐘點與授課時數分布圖'],
    ['department-salary-chart', '5. 教師鐘點費結構'],
    ['department-reduction-usage-chart', '6. 減授使用情形'],
    ['department-reduction-scatter-chart', '7. 各項減授工具與授課時數'],
    ['department-course-chart', '8. 開課結構'],
    ['department-large-chart', '9. 大班授課'],
    ['department-support-chart', '10. 支援外系'],
    ['department-graduate-overview-chart', '11. 學士班畢業學分－114 學年度學分結構'],
    ['department-graduate-trend-chart', '11. 學士班畢業學分－歷年總學分數']
];

function initDepartmentChartExpandButtons() {
    DEPARTMENT_EXPAND_CHARTS.forEach(([canvasId, title]) => {
        const canvas = document.getElementById(canvasId);
        if (!canvas || document.querySelector(`[data-expand-chart="${canvasId}"]`)) return;
        const card = canvas.closest('#department-dashboard > .bg-white, #department-dashboard > .grid > .bg-white');
        if (!card) return;
        let host;
        if (canvasId.startsWith('department-graduate-')) {
            // 區塊 11 有兩張圖；按鈕放在各自的小標題旁，不改動外層卡片排版。
            host = canvas.parentElement?.parentElement?.querySelector('h4') || null;
        } else {
            const heading = card.querySelector('h3');
            host = heading?.parentElement?.parentElement;
        }
        if (!host) return;
        host.classList.add('flex', 'items-start', 'justify-between', 'gap-3');
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.expandChart = canvasId;
        button.className = 'inline-flex shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-sm text-gray-600 shadow-sm hover:bg-blue-50 hover:text-ntpuBlue';
        button.title = '放大圖表';
        button.setAttribute('aria-label', `放大${title}`);
        button.innerHTML = '<i class="fa-solid fa-up-right-and-down-left-from-center"></i>';
        button.addEventListener('click', () => openDepartmentChartModal(canvasId, title));
        host.appendChild(button);
    });
}

let departmentModalChart = null;

// 複製 Chart.js 設定時保留 callback 函式，避免 JSON stringify/parse 導致 Tooltip callback 遺失。
function departmentCloneChartConfig(value) {
    if (Array.isArray(value)) return value.map(departmentCloneChartConfig);
    if (value && typeof value === 'object') {
        const copy = {};
        Object.keys(value).forEach(key => {
            const item = value[key];
            // Chart.js runtime objects不應複製；一般設定物件、陣列及函式則保留。
            if (typeof item === 'function') copy[key] = item;
            else if (item && typeof item === 'object' && ((typeof CanvasGradient !== 'undefined' && item instanceof CanvasGradient) || (typeof CanvasPattern !== 'undefined' && item instanceof CanvasPattern))) copy[key] = item;
            else copy[key] = departmentCloneChartConfig(item);
        });
        return copy;
    }
    return value;
}

function departmentChartExportTitle(canvasId, chart, fallbackTitle) {
    const yearSelectByChart = {
        'department-teachtime-chart': null,
        'department-excess-hours-chart': null,
        'department-salary-distribution-chart': 'department-distribution-year-select',
        'department-salary-chart': 'department-overview-year-select',
        'department-reduction-usage-chart': 'department-usage-year-select',
        'department-reduction-scatter-chart': 'department-scatter-year-select',
        'department-course-chart': 'department-course-year-select',
        'department-large-chart': 'department-large-year-select',
        'department-support-chart': 'department-support-year-select',
        'department-graduate-overview-chart': null,
        'department-graduate-trend-chart': null
    };
    const fixedYear = {
        'department-teachtime-chart': '111–114 學年度',
        'department-excess-hours-chart': '111–114 學年度',
        'department-graduate-overview-chart': '114 學年度',
        'department-graduate-trend-chart': '111–114 學年度'
    };
    const yearSelectId = yearSelectByChart[canvasId];
    const year = fixedYear[canvasId] || (yearSelectId
        ? `${document.getElementById(yearSelectId)?.value || '114'} 學年度`
        : '114 學年度');
    const department = departmentState.selectedDepartment || '全校';
    const topicByChart = {
        'department-teachtime-chart': '歷年授課時數',
        'department-excess-hours-chart': '歷年超支鐘點',
        'department-salary-distribution-chart': '超支鐘點與授課時數分布',
        'department-salary-chart': '教師鐘點費結構',
        'department-reduction-usage-chart': '減授使用情形',
        'department-reduction-scatter-chart': '各項減授工具與授課時數',
        'department-course-chart': '開課結構',
        'department-large-chart': '大班授課',
        'department-support-chart': '支援外系',
        'department-graduate-overview-chart': '學士班畢業學分',
        'department-graduate-trend-chart': '學士班畢業學分'
    };
    const type = chart?.config?.type || 'bar';
    const indexAxis = chart?.options?.indexAxis || chart?.config?._config?.options?.indexAxis;
    const scales = chart?.options?.scales || {};
    const isStacked = Boolean(scales.x?.stacked || scales.y?.stacked);
    const chartType = type === 'line' ? '折線圖'
        : indexAxis === 'y' ? (isStacked ? '堆疊橫條圖' : '橫條圖')
        : (isStacked ? '堆疊長條圖' : '長條圖');
    return `${year}｜${department}｜${topicByChart[canvasId] || fallbackTitle || '圖表'}｜${chartType}`;
}

function openDepartmentChartModal(canvasId, title) {
    const sourceCanvas = document.getElementById(canvasId);
    const sourceChart = sourceCanvas && window.Chart ? Chart.getChart(sourceCanvas) : null;
    const modal = document.getElementById('department-chart-modal');
    const modalCanvas = document.getElementById('department-chart-modal-canvas');
    const modalWrap = document.getElementById('department-chart-modal-chart-wrap');
    const heading = document.getElementById('department-chart-modal-title');
    const download = document.getElementById('department-chart-download');
    if (!sourceChart || !modal || !modalCanvas || !download) return;

    if (departmentModalChart) {
        departmentModalChart.destroy();
        departmentModalChart = null;
    }
    const modalTitle = departmentChartExportTitle(canvasId, sourceChart, title);
    if (heading) heading.textContent = modalTitle;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');

    // 放大視窗與匯出圖片皆固定 4:3；依視窗高度計算寬度，避免高度限制破壞比例。
    if (modalWrap) {
        modalWrap.style.width = 'min(100%, 960px, calc((100vh - 190px) * 4 / 3))';
        modalWrap.style.maxWidth = '960px';
        modalWrap.style.height = 'auto';
        modalWrap.style.aspectRatio = '4 / 3';
        modalWrap.style.maxHeight = 'none';
    }
    modalCanvas.style.width = '100%';
    modalCanvas.style.height = '100%';

    const originalConfig = sourceChart.config?._config || {
        type: sourceChart.config.type,
        data: sourceChart.data,
        options: sourceChart.options,
        plugins: sourceChart.config.plugins
    };
    const config = departmentCloneChartConfig(originalConfig);
    config.options = config.options || {};
    config.options.responsive = true;
    config.options.maintainAspectRatio = false;
    config.options.animation = false;
    config.options.layout = config.options.layout || {};
    config.options.layout.padding = {
        ...(config.options.layout.padding || {}),
        top: Math.max(12, Number(config.options.layout.padding?.top) || 0),
        right: Math.max(18, Number(config.options.layout.padding?.right) || 0),
        bottom: Math.max(12, Number(config.options.layout.padding?.bottom) || 0),
        left: Math.max(18, Number(config.options.layout.padding?.left) || 0)
    };
    config.options.scales = config.options.scales || {};
    // 個別圖表若原設定未提供軸標題，於放大圖補上；有既有標題則保留其動態文字。
    const defaultAxisTitles = {
        'department-teachtime-chart': { x: '學年度', y: '授課時數' },
        'department-excess-hours-chart': { x: '學年度', y: '時數' },
        'department-salary-distribution-chart': { x: document.getElementById('department-distribution-variable')?.selectedOptions?.[0]?.textContent || '變數', y: '教師人數' },
        'department-salary-chart': { x: '學年度', y: '時數' },
        'department-reduction-usage-chart': { x: document.getElementById('department-usage-variable')?.selectedOptions?.[0]?.textContent || '變數', y: '教師人數' },
        'department-reduction-scatter-chart': {
            x: document.getElementById('department-scatter-x')?.selectedOptions?.[0]?.textContent || '減授工具',
            y: document.getElementById('department-scatter-y')?.selectedOptions?.[0]?.textContent || '授課時數'
        },
        'department-course-chart': { x: '學分／時數／課程數', y: '課程類別' },
        'department-large-chart': { x: '學分／時數／課程數', y: '課程類別' },
        'department-support-chart': { x: '學分／時數／課程數', y: '課程類別' },
        'department-graduate-overview-chart': { x: '學分', y: '畢業學分類別' },
        'department-graduate-trend-chart': { x: '學年度', y: '總學分數' }
    }[canvasId] || {};
    if (canvasId === 'department-salary-distribution-chart') {
        config.options.scales.x = config.options.scales.x || {};
        config.options.scales.x.title = config.options.scales.x.title || {};
        config.options.scales.x.title.text = document.getElementById('department-distribution-variable')?.selectedOptions?.[0]?.textContent || '變數';
    } else if (canvasId === 'department-reduction-usage-chart') {
        config.options.scales.x = config.options.scales.x || {};
        config.options.scales.x.title = config.options.scales.x.title || {};
        config.options.scales.x.title.text = document.getElementById('department-usage-variable')?.selectedOptions?.[0]?.textContent || '變數';
    }
    ['x', 'y'].forEach(axis => {
        const scale = config.options.scales[axis] || (config.options.scales[axis] = {});
        scale.title = scale.title || {};
        if (scale.title.text === undefined || scale.title.text === null || scale.title.text === '') {
            scale.title.text = defaultAxisTitles[axis] || (axis === 'x' ? '橫軸' : '縱軸');
        }
        scale.title.display = true;
        scale.title.align = 'center';
        scale.title.font = { ...(scale.title.font || {}), size: 13, weight: '600' };
        scale.title.padding = axis === 'x' ? { top: 10, bottom: 0 } : { top: 0, bottom: 0 };
    });
    departmentModalChart = new Chart(modalCanvas.getContext('2d'), config);
    departmentModalChart.resize();
    departmentModalChart.update('none');

    download.href = '#';
    download.dataset.title = modalTitle;
    download.dataset.filename = `${modalTitle.replace(/[\s\/\\:：｜|]+/g, '_').replace(/_+/g, '_')}.png`;
    download.onclick = function (event) {
        event.preventDefault();
        const chart = departmentModalChart;
        if (!chart) return;
        chart.stop();
        chart.resize();
        chart.update('none');

        // 輸出畫布本身固定 4:3，標題與四周留白均包含在 4:3 成品內。
        const source = chart.canvas;
        const outputWidth = 1200;
        const outputHeight = 900;
        const paddingX = 42;
        const paddingTop = 26;
        const paddingBottom = 34;
        const titleGap = 18;
        const fontSize = 20;
        const lineHeight = 29;
        const titleText = heading?.textContent || download.dataset.title || '圖表';
        const exportCanvas = document.createElement('canvas');
        const exportContext = exportCanvas.getContext('2d');
        const ratio = Math.max(2, window.devicePixelRatio || 1);
        exportContext.font = `700 ${fontSize}px "Microsoft JhengHei", "Noto Sans TC", sans-serif`;
        const maxTitleWidth = outputWidth - paddingX * 2;
        const titleLines = [];
        let currentLine = '';
        for (const char of titleText) {
            const candidate = currentLine + char;
            if (currentLine && exportContext.measureText(candidate).width > maxTitleWidth) {
                titleLines.push(currentLine);
                currentLine = char;
            } else currentLine = candidate;
        }
        if (currentLine) titleLines.push(currentLine);
        const titleHeight = Math.max(1, titleLines.length) * lineHeight;
        const chartBox = {
            x: paddingX,
            y: paddingTop + titleHeight + titleGap,
            width: outputWidth - paddingX * 2,
            height: outputHeight - paddingTop - titleHeight - titleGap - paddingBottom
        };
        const sourceWidth = source.width;
        const sourceHeight = source.height;
        const fitScale = Math.min(chartBox.width / sourceWidth, chartBox.height / sourceHeight);
        const drawWidth = sourceWidth * fitScale;
        const drawHeight = sourceHeight * fitScale;
        const drawX = (outputWidth - drawWidth) / 2;
        const drawY = chartBox.y + (chartBox.height - drawHeight) / 2;

        exportCanvas.width = outputWidth * ratio;
        exportCanvas.height = outputHeight * ratio;
        exportCanvas.style.width = `${outputWidth}px`;
        exportCanvas.style.height = `${outputHeight}px`;
        exportContext.scale(ratio, ratio);
        exportContext.fillStyle = '#ffffff';
        exportContext.fillRect(0, 0, outputWidth, outputHeight);
        exportContext.font = `700 ${fontSize}px "Microsoft JhengHei", "Noto Sans TC", sans-serif`;
        exportContext.fillStyle = '#1f2937';
        exportContext.textAlign = 'center';
        exportContext.textBaseline = 'top';
        titleLines.forEach((line, index) => exportContext.fillText(line, outputWidth / 2, paddingTop + index * lineHeight));
        exportContext.drawImage(source, drawX, drawY, drawWidth, drawHeight);
        const imageUrl = exportCanvas.toDataURL('image/png');
        if (!imageUrl || imageUrl === 'data:,') {
            console.error('圖表 PNG 匯出失敗：Canvas 尚未完成繪製。');
            alert('圖表尚未完成繪製，請稍後再試。');
            return;
        }
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = download.dataset.filename || 'ntpu-chart.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
    };
}

function closeDepartmentChartModal() {
    const modal = document.getElementById('department-chart-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
    if (departmentModalChart) {
        departmentModalChart.destroy();
        departmentModalChart = null;
    }
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDepartmentChartModal();
});

document.addEventListener('DOMContentLoaded', initTeacherAnalysis);


/* =========================================================
 * B：各系所分析
 * ========================================================= */

const departmentState = {
    selectedCollege: '',
    selectedDepartment: '',
    teacherType: 'fulltime',
    salaryMode: 'total',
    charts: {},
    excessMode: 'total'
};

const DEPARTMENT_COURSE_CATEGORIES = [
    {label:'必修', key:'必修'},
    {label:'選修', key:'選修'},
    {label:'通識', key:'通識'},
    {label:'大一國文', key:'大一國文'},
    {label:'基礎', key:'基礎'}
];

const DEPARTMENT_SALARY_FIELDS = [
    '正課',
    '實習',
    '大班',
    '外語',
    '行政減授',
    '進修學士班折抵',
    '新進教師減授及返還',
    '計畫類',
    '指導研究生'
];

// 「減授／計畫／指導」類項目使用細斜線填滿，避免與一般授課項目混淆。
const DEPARTMENT_SALARY_HATCH_FIELDS = new Set([
    '進修學士班折抵',
    '新進教師減授及返還',
    '計畫類',
    '指導研究生'
]);

const DEPARTMENT_SALARY_COLORS = [
    '#156178', '#5AB5BF', '#FF8957', '#A53914', '#C7CDD3',
    '#5AB5BF', '#FED257', '#FF8957', '#A53914', '#475569'
];

function departmentCreateHatchPattern(color) {
    const tile = document.createElement('canvas');
    tile.width = 8;
    tile.height = 8;
    const ctx = tile.getContext('2d');
    if (!ctx) return color;

    // 透明底＋細密 45° 斜線；每 8px 重複一次。
    ctx.clearRect(0, 0, tile.width, tile.height);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(6, -2);
    ctx.moveTo(2, 10);
    ctx.lineTo(10, 2);
    ctx.stroke();
    return ctx.createPattern(tile, 'repeat') || color;
}

function departmentRowDepartment(row) {
    return row.系所 || row.單位 || '';
}

function departmentRows(topic) {
    // 兼任（包含合授）的鐘點費結構改用獨立實支資料；其他兼任類別維持原有無資料設定。
    if (departmentState.teacherType !== 'fulltime' &&
        (topic === 'teachtime' || (topic === 'salary' && !analysisIsAdjunctIncl(departmentState.teacherType)))) {
        return [];
    }
    return analysisNormalizeRows(topic, topic === 'course', departmentState.teacherType).filter(row =>
        departmentRowDepartment(row) === departmentState.selectedDepartment
    );
}

function departmentSetNoData(canvasId, placeholderId, show) {
    const canvas = document.getElementById(canvasId);
    const placeholder = document.getElementById(placeholderId);
    if (show) {
        const keyMap = {
            'department-teachtime-chart':'teachtime', 'department-salary-chart':'salary',
            'department-excess-hours-chart':'excessHours', 'department-salary-distribution-chart':'salaryDistribution',
            'department-reduction-usage-chart':'reductionUsage', 'department-reduction-scatter-chart':'reductionScatter'
        };
        departmentChartDestroy(keyMap[canvasId] || canvasId);
    }
    if (canvas) canvas.style.display = show ? 'none' : '';
    if (placeholder) {
        placeholder.classList.toggle('hidden', !show);
        placeholder.classList.toggle('flex', show);
    }
}

function departmentLatestRow(topic) {
    const rows = departmentRows(topic);
    if (!rows.length) return null;
    return [...rows].sort((a,b) => Number(b.__year) - Number(a.__year))[0];
}

function departmentRowForYear(topic, year) {
    const targetYear = Number(year);
    return departmentRows(topic).find(row => Number(row.__year) === targetYear) || null;
}

// 1、4–6 區塊各自使用學年度篩選，不影響其他區塊的學年度或篩選設定。
window.departmentSectionYearChanged = function departmentSectionYearChanged(section) {
    if (section === 'overview') renderDepartmentOverview();
    else if (section === 'course') updateDepartmentCourseCharts();
    else if (section === 'large') updateDepartmentLargeChart();
    else if (section === 'support') updateDepartmentSupportChart();
    else if (section === 'excess') renderDepartmentExcessHours();
    else if (section === 'distribution') renderDepartmentSalaryDistribution();
    else if (section === 'usage') renderDepartmentReductionUsage();
    else if (section === 'scatter') renderDepartmentReductionScatter();
};

function departmentNumber(row, field) {
    return analysisNumber(row?.[field]);
}

function departmentAverage(row, field) {
    const teachers = departmentNumber(row, '教師人數');
    return teachers ? departmentNumber(row, field) / teachers : null;
}

function departmentFormat(value, suffix='') {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return '—';
    const n = Number(value);
    const digits = Math.abs(n % 1) < 0.000001 ? 0 : 2;
    return `${n.toLocaleString('zh-TW', {minimumFractionDigits:digits, maximumFractionDigits:2})}${suffix}`;
}

function departmentCourseField(prefix, unit) {
    return `${prefix}${unit}`;
}

function departmentCourseValue(row, prefix, unit, stat='sum') {
    const field = departmentCourseField(prefix, unit);
    const value = departmentNumber(row, field);
    if (stat === 'average') {
        const teachers = departmentNumber(row, '教師人數');
        return teachers ? value / teachers : 0;
    }
    return value;
}

function departmentChartDestroy(key) {
    if (departmentState.charts[key]) {
        departmentState.charts[key].destroy();
        departmentState.charts[key] = null;
    }
}

function departmentMakeBarChart(canvasId, key, labels, values, options={}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;
    departmentChartDestroy(key);

    departmentState.charts[key] = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: labels.map(analysisDisplayText),
            datasets: [{
                label: analysisDisplayText(options.label || ''),
                data: values,
                borderWidth: 1,
                maxBarThickness: 20
            }]
        },
        options: {
            responsive:true,
            maintainAspectRatio:false,
            indexAxis: options.horizontal ? 'y' : 'x',
            plugins:{
                legend:{display:Boolean(options.label)},
                tooltip:{
                    callbacks:{
                        label: ctx => `${ctx.dataset.label ? analysisTooltipSeriesLabel(ctx.dataset.label) + ': ' : ''}${departmentFormat(ctx.parsed[options.horizontal ? 'x' : 'y'], options.suffix || '')}`
                    }
                }
            },
            scales:{
                x:{
                    type: options.horizontal ? 'linear' : 'category',
                    title:{display:true,text:options.horizontal ? analysisDisplayUnit(options.suffixLabel || '數值') : '項目'},
                    ticks:{
                        callback:function(value) {
                            return analysisDisplayText(options.horizontal ? value : this.getLabelForValue(value));
                        }
                    }
                },
                y:{
                    type: options.horizontal ? 'category' : 'linear',
                    title:{display:true,text:options.horizontal ? '項目' : analysisDisplayUnit(options.suffixLabel || '數值')},
                    ticks:{
                        callback:function(value) {
                            return analysisDisplayText(options.horizontal ? this.getLabelForValue(value) : value);
                        }
                    }
                }
            }
        }
    });
}

function departmentMakeLineChart(canvasId, key, labels, datasets, suffix=' 小時', checkmarkLegend = false) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;
    departmentChartDestroy(key);

    departmentState.charts[key] = new Chart(canvas.getContext('2d'), {
        type:'line',
        data:{labels:labels.map(analysisDisplayText), datasets:datasets.map((d, index) => ({
            ...d,
            borderColor: d.borderColor || ['#5AB5BF', '#FF8957', '#156178'][index % 3],
            backgroundColor: d.backgroundColor || ['#5AB5BF', '#FF8957', '#156178'][index % 3],
            label:analysisDisplayText(d.label), borderWidth:2, tension:.25, fill:false, pointRadius:4
        }))},
        options:{
            responsive:true, maintainAspectRatio:false,
            interaction:{mode:'index',intersect:false},
            plugins:{
                tooltip:{callbacks:{label:ctx => `${analysisTooltipSeriesLabel(ctx.dataset.label)}: ${departmentFormat(ctx.parsed.y,suffix)}`}},
                legend: checkmarkLegend ? {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 14,
                        boxHeight: 14,
                        padding: 12,
                        // 自訂圖例狀態，不使用預設刪除線；顏色沿用各資料線原本顏色。
                        generateLabels: chart => chart.data.datasets.map((dataset, index) => {
                            const meta = chart.getDatasetMeta(index);
                            const color = dataset.borderColor || dataset.backgroundColor || '#64748b';
                            return {
                                text: dataset.label,
                                datasetIndex: index,
                                hidden: false,
                                fillStyle: color,
                                strokeStyle: color,
                                lineWidth: 1
                            };
                        })
                    },
                    onClick: (event, legendItem, legend) => {
                        const chart = legend.chart;
                        const index = legendItem.datasetIndex;
                        if (index === undefined) return;
                        chart.setDatasetVisibility(index, !chart.isDatasetVisible(index));
                        chart.update();
                    }
                } : {position:'bottom'}
            },
            scales:{
                x:{
                    type:'category',
                    title:{display:true,text:'學年度'},
                    ticks:{callback:function(value){ return analysisDisplayText(this.getLabelForValue(value)); }}
                },
                y:{
                    type:'linear',
                    title:{display:true,text:suffix.replace(/^ /,'')},
                    ticks:{callback:function(value){ return analysisDisplayText(value); }}
                }
            }
        },
        plugins: checkmarkLegend ? [{
            id: 'departmentLineLegendCheckmark',
            afterDraw(chart) {
                const legend = chart.legend;
                if (!legend || !legend.legendItems || !legend.legendHitBoxes) return;
                const ctx = chart.ctx;
                const labelsOptions = legend.options.labels || {};
                const boxSize = Math.min(labelsOptions.boxWidth || 14, labelsOptions.boxHeight || 14);
                ctx.save();
                legend.legendItems.forEach((item, index) => {
                    const datasetIndex = item.datasetIndex;
                    if (datasetIndex === undefined || !chart.isDatasetVisible(datasetIndex)) return;
                    const hitBox = legend.legendHitBoxes[index];
                    if (!hitBox) return;
                    const x = hitBox.left + boxSize / 2;
                    const y = hitBox.top + hitBox.height / 2;
                    const radius = boxSize * 0.34;
                    ctx.beginPath();
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.8;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.moveTo(x - radius * 0.75, y);
                    ctx.lineTo(x - radius * 0.15, y + radius * 0.6);
                    ctx.lineTo(x + radius * 0.85, y - radius * 0.65);
                    ctx.stroke();
                });
                ctx.restore();
            }
        }] : []
    });
}

function departmentMakeStackedChart(canvasId, key, labels, datasets, average = false) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;
    departmentChartDestroy(key);

    departmentState.charts[key] = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: labels.map(analysisDisplayText),
            datasets: datasets.map(d => ({
                ...d,
                label: analysisDisplayText(d.label),
                borderWidth: 1
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 14,
                        boxHeight: 14,
                        padding: 12,
                        // 不使用 Chart.js 預設的 hidden 樣式，避免隱藏系列時文字出現刪除線。
                        // 圓形圖例仍沿用原本的顏色規則。
                        generateLabels: chart => chart.data.datasets.map((dataset, index) => ({
                            text: dataset.label,
                            datasetIndex: index,
                            hidden: false,
                            fillStyle: DEPARTMENT_SALARY_COLORS[index] || '#64748b',
                            strokeStyle: DEPARTMENT_SALARY_COLORS[index] || '#64748b',
                            lineWidth: 1
                        }))
                    },
                    // 保留原本的點選切換行為，但不以文字刪除線表示隱藏狀態。
                    onClick: (event, legendItem, legend) => {
                        const chart = legend.chart;
                        const index = legendItem.datasetIndex;
                        if (index === undefined) return;
                        chart.setDatasetVisibility(index, !chart.isDatasetVisible(index));
                        chart.update();
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: ctx => `${analysisDisplayText(ctx.dataset.label)}: ${departmentFormat(ctx.parsed.y, ' 小時')}`
                    }
                }
            },
            scales: {
                x: {
                    type: 'category',
                    stacked: true,
                    title: { display: true, text: '學年度' },
                    ticks: {
                        callback: function(value) {
                            return analysisDisplayText(this.getLabelForValue(value));
                        }
                    }
                },
                y: {
                    type: 'linear',
                    stacked: true,
                    title: { display: true, text: average ? '每位教師平均時數' : '時數' },
                    ticks: {
                        callback: function(value) {
                            return analysisDisplayText(value);
                        }
                    }
                }
            }
        },
        // 在圖表繪製後，於可見系列的圓形圖例上繪製白色勾選符號。
        plugins: [{
            id: 'departmentLegendCheckmark',
            afterDraw(chart) {
                const legend = chart.legend;
                if (!legend || !legend.legendItems || !legend.legendHitBoxes) return;

                const ctx = chart.ctx;
                const labelsOptions = legend.options.labels || {};
                const boxWidth = labelsOptions.boxWidth || 14;
                const boxHeight = labelsOptions.boxHeight || 14;
                const boxSize = Math.min(boxWidth, boxHeight);

                ctx.save();
                legend.legendItems.forEach((item, index) => {
                    const datasetIndex = item.datasetIndex;
                    if (datasetIndex === undefined || !chart.isDatasetVisible(datasetIndex)) return;

                    const hitBox = legend.legendHitBoxes[index];
                    if (!hitBox) return;

                    // Chart.js 的圖例 hitbox 從每個項目的左上角開始；圓形位於項目開頭。
                    const x = hitBox.left + boxSize / 2;
                    const y = hitBox.top + hitBox.height / 2;
                    const radius = boxSize * 0.34;

                    ctx.beginPath();
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.8;
                    ctx.lineCap = 'round';
                    ctx.lineJoin = 'round';
                    ctx.moveTo(x - radius * 0.75, y);
                    ctx.lineTo(x - radius * 0.15, y + radius * 0.6);
                    ctx.lineTo(x + radius * 0.85, y - radius * 0.65);
                    ctx.stroke();
                });
                ctx.restore();
            }
        }]
    });
}

function initDepartmentSelectors() {
    const college = document.getElementById('department-analysis-college');
    const dept = document.getElementById('department-analysis-select');
    if (!college || !dept || !analysisState.loaded) return;

    const colleges = analysisUnique(analysisState.data.affairs.map(r => r.學院));
    college.innerHTML = `<option value="">請選擇學院</option>` +
        colleges.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

    const preferred = analysisState.data.affairs[0]?.學院 || '';
    departmentState.selectedCollege = colleges.includes(departmentState.selectedCollege)
        ? departmentState.selectedCollege : preferred;
    college.value = departmentState.selectedCollege;
    populateDepartmentSelector();
}

function populateDepartmentSelector() {
    const college = document.getElementById('department-analysis-college');
    const dept = document.getElementById('department-analysis-select');
    if (!college || !dept) return;

    departmentState.selectedCollege = college.value;
    const departments = analysisUnique(
        analysisState.data.affairs
            .filter(r => !departmentState.selectedCollege || r.學院 === departmentState.selectedCollege)
            .map(r => r.系所)
    );

    dept.innerHTML = `<option value="">請選擇系所</option>` +
        departments.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');

    if (!departments.includes(departmentState.selectedDepartment)) {
        departmentState.selectedDepartment = departments[0] || '';
    }
    dept.value = departmentState.selectedDepartment;
}

function departmentCollegeChanged() {
    populateDepartmentSelector();
    loadDepartmentAnalysis();
}

// Explicitly expose the handler on window because index.html calls it from an inline onchange attribute.
window.departmentTeacherTypeChanged = function departmentTeacherTypeChanged() {
    departmentState.teacherType = document.getElementById('department-analysis-teacher-type')?.value || 'fulltime';
    loadDepartmentAnalysis();
};

function loadDepartmentAnalysis() {
    initDepartmentChartExpandButtons();
    if (!analysisState.loaded) return;
    departmentState.teacherType = document.getElementById('department-analysis-teacher-type')?.value || departmentState.teacherType || 'fulltime';
    const select = document.getElementById('department-analysis-select');
    if (select) departmentState.selectedDepartment = select.value;

    if (!departmentState.selectedDepartment) {
        renderDepartmentEmpty();
        return;
    }

    renderDepartmentOverview();
    renderDepartmentTeachtime();
    renderDepartmentExcessHours();
    renderDepartmentSalaryDistribution();
    renderDepartmentSalary();
    renderDepartmentReductionUsage();
    renderDepartmentReductionScatter();
    updateDepartmentCourseCharts();
    updateDepartmentLargeChart();
    updateDepartmentSupportChart();
    renderDepartmentGraduate();

    const status = document.getElementById('department-analysis-status');
    if (status) status.textContent = `目前分析系所：${departmentState.selectedDepartment}`;
}

function renderDepartmentEmpty() {
    const status = document.getElementById('department-analysis-status');
    if (status) status.textContent = '請選擇學院與系所。';
    const cards = document.getElementById('department-overview-cards');
    if (cards) cards.innerHTML = '<div class="col-span-full text-center text-gray-400 py-8">請先選擇系所。</div>';
}

function renderDepartmentOverview() {
    const target = document.getElementById('department-overview-cards');
    if (!target) return;

    const selectedYear = document.getElementById('department-overview-year-select')?.value || '114';
    const teach = departmentRowForYear('teachtime', selectedYear);
    const course = departmentRowForYear('course', selectedYear);
    const salary = departmentRowForYear('salary', selectedYear);

    const isAdjunctIncl = analysisIsAdjunctIncl(departmentState.teacherType);
    const teachers = isAdjunctIncl
        ? departmentNumber(salary, '實支教師數')
        : departmentNumber(teach,'教師人數') || departmentNumber(course,'教師人數') || departmentNumber(salary,'教師人數');
    const actual = isAdjunctIncl
        ? departmentNumber(salary, '學年度實支')
        : departmentNumber(teach,'實際授課時數');
    const avg = teachers ? actual / teachers : null;

    const cards = [
        [isAdjunctIncl ? '實支教師數' : '教師人數', teachers, ' 人'],
        [isAdjunctIncl ? '實支鐘點' : '實際授課時數', actual, ' 小時'],
        [isAdjunctIncl ? '平均實支鐘點' : '平均授課時數', avg, ' 小時'],
        ['開課學分', departmentNumber(course,'學分加總'), ' 學分'],
        ['開課時數', departmentNumber(course,'時數加總'), ' 小時'],
        ['開課課程數', departmentNumber(course,'堂數加總'), ' 門'],
        ['大班學分', departmentNumber(course,'大班學分加總'), ' 學分'],
        ['大班時數', departmentNumber(course,'大班時數加總'), ' 小時'],
        ['大班課程數', departmentNumber(course,'大班堂數加總'), ' 門'],
        ['支援外系學分', departmentNumber(course,'支援學分加總'), ' 學分'],
        ['支援外系時數', departmentNumber(course,'支援時數加總'), ' 小時'],
        ['支援外系課程數', departmentNumber(course,'支援堂數加總'), ' 門']
    ];

    target.innerHTML = cards.map(([label,value,suffix]) => `
        <div class="bg-gray-50 rounded-xl border border-gray-200/70 p-4">
            <div class="text-xs font-bold text-gray-500 mb-2">${escapeHtml(label)}</div>
            <div class="text-xl font-black text-ntpuBlue">${departmentFormat(value,suffix)}</div>
        </div>
    `).join('');
}

function renderDepartmentTeachtime() {
    const isAdjunctIncl = analysisIsAdjunctIncl(departmentState.teacherType);
    const heading = document.querySelector('#department-teachtime-chart')?.closest('.bg-white')?.querySelector('h3');
    const description = document.querySelector('#department-teachtime-chart')?.closest('.bg-white')?.querySelector('p');
    if (heading) heading.textContent = isAdjunctIncl ? '2. 歷年實支鐘點' : '2. 歷年授課時數';
    if (description) description.textContent = isAdjunctIncl
        ? '111–114 學年度，呈現學年度實支與平均實支鐘點。'
        : '資料來源：教務處提供之教師授課時數。';
    if (departmentState.teacherType !== 'fulltime' && !isAdjunctIncl) {
        departmentSetNoData('department-teachtime-chart', 'department-teachtime-no-data', true);
        return;
    }
    departmentSetNoData('department-teachtime-chart', 'department-teachtime-no-data', false);
    const rows = (isAdjunctIncl ? departmentRows('salary') : departmentRows('teachtime'))
        .sort((a,b) => Number(a.__year)-Number(b.__year));
    const years = rows.map(r => r.__year);

    if (isAdjunctIncl) {
        const actual = rows.map(r => departmentNumber(r, '學年度實支'));
        const avg = rows.map(r => {
            const paidTeachers = departmentNumber(r, '實支教師數');
            return paidTeachers ? departmentNumber(r, '學年度實支') / paidTeachers : null;
        });
        departmentMakeLineChart('department-teachtime-chart','teachtime',years,[
            {label:'學年度實支',data:actual},
            {label:'平均實支鐘點',data:avg}
        ], ' 小時', true);
        return;
    }

    const actual = rows.map(r => departmentNumber(r,'實際授課時數'));
    const avg = rows.map(r => departmentAverage(r,'實際授課時數'));
    const weighted = rows.map(r => departmentNumber(r,'加權授課時數'));
    departmentMakeLineChart('department-teachtime-chart','teachtime',years,[
        {label:'實際授課時數',data:actual},
        {label:'平均授課時數',data:avg},
        {label:'加權授課時數',data:weighted}
    ], ' 小時', true);
}


const DEPARTMENT_REDUCTION_FIELDS = [
    '行政減授', '進修學士班折抵', '新進教師減授及返還', '計畫類', '指導研究生'
];
const DEPARTMENT_DISTRIBUTION_Y_FIELDS = ['學年超支鐘點', '實際授課時數', '加權授課時數'];

function departmentReductionTotal(row) {
    return DEPARTMENT_REDUCTION_FIELDS.reduce((sum,field)=>sum+departmentNumber(row,field),0);
}

function departmentDistributionRows() {
    if (departmentState.teacherType !== 'fulltime') return [];
    return (analysisState.data.salaryDistribution || []).filter(row =>
        (row.系所 || '') === departmentState.selectedDepartment
    );
}

function departmentSelectedYear(id) {
    return Number(document.getElementById(id)?.value || 114);
}

function departmentHistogram(values, binWidth = 1, fixedMin = null, fixedMax = null) {
    const sorted = values.map(Number).filter(Number.isFinite).sort((a,b)=>a-b);
    const step = Number(binWidth) > 0 ? Number(binWidth) : 1;
    if (!sorted.length) return {counts:[], start:Number.isFinite(fixedMin)?fixedMin:0, step, outOfRange:0};
    const start = Number.isFinite(fixedMin) ? Number(fixedMin) : Math.floor(sorted[0] / step) * step;
    const end = Number.isFinite(fixedMax) ? Number(fixedMax) : sorted[sorted.length-1];
    const binCount = Math.max(1, Math.ceil((end - start) / step - 1e-9));
    const counts = Array(binCount).fill(0);
    let outOfRange = 0;
    sorted.forEach(v => {
        if ((Number.isFinite(fixedMin) && v < start) || (Number.isFinite(fixedMax) && v > end)) {
            outOfRange++;
            return;
        }
        // 固定範圍時將最大端點納入最後一組；範圍外資料不錯置到邊界組。
        const rawIndex = Math.floor((v - start) / step);
        const index = Math.max(0, Math.min(binCount - 1, rawIndex));
        counts[index]++;
    });
    return {counts, start, step, outOfRange};
}

function departmentMakeHistogram(canvasId,key,values,label,binWidth = 1, fixedMin = null, fixedMax = null) {
    const canvas=document.getElementById(canvasId); if(!canvas) return;
    departmentChartDestroy(key);
    const {counts,start,step}=departmentHistogram(values, binWidth, fixedMin, fixedMax);
    const end = start + counts.length * step;
    const histogramData = counts.map((count,index)=>({x:start+(index+0.5)*step,y:count}));
    departmentState.charts[key]=new Chart(canvas.getContext('2d'),{
        type:'bar',
        data:{datasets:[{label,data:histogramData,backgroundColor:'rgba(31,87,152,.72)',borderColor:'#52BAFF',borderWidth:0,barPercentage:1,categoryPercentage:1}]},
        options:{
            responsive:true,
            maintainAspectRatio:false,
            parsing:{xAxisKey:'x',yAxisKey:'y'},
            plugins:{
                legend:{display:false},
                tooltip:{callbacks:{
                    title:items=>{
                        if(!items.length)return '';
                        const center=Number(items[0].raw.x);
                        const lower=Number((center-step/2).toFixed(2));
                        const upper=Number((center+step/2).toFixed(2));
                        return `${lower}–${upper}`;
                    },
                    label:ctx=>` ${ctx.raw.y} 位教師`
                }}
            },
            scales:{
                x:{
                    type:'linear',min:start,max:end,
                    title:{display:true,text:label,align:'center',padding:{top:8}},
                    ticks:{type:'linear',stepSize:1,autoSkip:true,maxTicksLimit:12,maxRotation:0,minRotation:0}
                },
                y:{type:'linear',beginAtZero:true,title:{display:true,text:'教師人數',align:'center',padding:{bottom:8}},ticks:{precision:0}}
            }
        }
    });
}

function renderDepartmentExcessHours() {
    if(departmentState.teacherType!=='fulltime'){
        departmentSetNoData('department-excess-hours-chart','department-excess-hours-no-data',true);return;
    }
    departmentSetNoData('department-excess-hours-chart','department-excess-hours-no-data',false);
    const rows=(analysisState.data.salary||[]).filter(r=>(r.系所||'')===departmentState.selectedDepartment)
        .sort((a,b)=>Number(a.年度)-Number(b.年度));
    const average=document.getElementById('department-excess-mode')?.value==='average';
    const fields=['學年超支鐘點','實際授課時數','加權授課時數'];
    const years=rows.map(r=>`${r.年度} 學年度`);
    const colors=['#FF8957','#5AB5BF','#156178'];
    const datasets=fields.map((field,i)=>({
        label:field,
        data:rows.map(r=>{
            const n=departmentNumber(r,field);
            return average?(departmentNumber(r,'教師人數')?n/departmentNumber(r,'教師人數'):null):n;
        }),
        backgroundColor:colors[i]
    }));
    const canvas=document.getElementById('department-excess-hours-chart'); if(!canvas)return;
    departmentChartDestroy('excessHours');
    departmentState.charts.excessHours=new Chart(canvas.getContext('2d'),{
        type:'bar',data:{labels:years,datasets},
        options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom'}},
            scales:{x:{stacked:false},y:{beginAtZero:true,title:{display:true,text:average?'每位教師平均時數':'時數'}}}}
    });
}

function renderDepartmentSalaryDistribution() {
    if(departmentState.teacherType!=='fulltime'){departmentSetNoData('department-salary-distribution-chart','department-salary-distribution-no-data',true);return;}
    departmentSetNoData('department-salary-distribution-chart','department-salary-distribution-no-data',false);
    const year=departmentSelectedYear('department-distribution-year-select');
    const field=document.getElementById('department-distribution-variable')?.value||'學年超支鐘點';
    const includeZero=document.getElementById('department-distribution-zero')?.value==='include';
    const rows=departmentDistributionRows().filter(r=>Number(r.年度)===year && (includeZero || departmentNumber(r,field)!==0));
    const rangeByField = {'學年超支鐘點':15,'實際授課時數':32,'加權授課時數':35};
    const axisMax = rangeByField[field] ?? 35;
    const values = rows.map(r=>departmentNumber(r,field));
    departmentMakeHistogram('department-salary-distribution-chart','salaryDistribution',values,field,1,0,axisMax);
    const note=document.getElementById('department-distribution-count'); if(note){const outside=values.filter(v=>v<0||v>axisMax).length;note.textContent=`樣本數：${values.length} 位教師；每組 1 小時；圖表範圍 0–${axisMax} 小時，範圍外 ${outside} 位未顯示。`;}
}

function renderDepartmentReductionUsage() {
    if(departmentState.teacherType!=='fulltime'){departmentSetNoData('department-reduction-usage-chart','department-reduction-usage-no-data',true);return;}
    departmentSetNoData('department-reduction-usage-chart','department-reduction-usage-no-data',false);
    const year=departmentSelectedYear('department-usage-year-select');
    const field=document.getElementById('department-usage-variable')?.value||DEPARTMENT_REDUCTION_FIELDS[0];
    const includeZero=document.getElementById('department-usage-zero')?.value==='include';
    const rows=departmentDistributionRows().filter(r=>Number(r.年度)===year);
    const values=rows.filter(r=>includeZero || (field==='減授總和'?departmentReductionTotal(r):departmentNumber(r,field))!==0).map(r=>field==='減授總和'?departmentReductionTotal(r):departmentNumber(r,field));
    departmentMakeHistogram('department-reduction-usage-chart','reductionUsage',values,field,0.5,0,10);
    const note=document.getElementById('department-usage-count'); if(note){const outside=values.filter(v=>v<0||v>10).length;note.textContent=`樣本數：${values.length} 位教師；每組 0.5 小時；圖表範圍 0–10 小時，範圍外 ${outside} 位未顯示。`;}
}

function renderDepartmentReductionScatter() {
    if(departmentState.teacherType!=='fulltime'){departmentSetNoData('department-reduction-scatter-chart','department-reduction-scatter-no-data',true);return;}
    departmentSetNoData('department-reduction-scatter-chart','department-reduction-scatter-no-data',false);
    const year=departmentSelectedYear('department-scatter-year-select');
    const xField=document.getElementById('department-scatter-x')?.value||DEPARTMENT_REDUCTION_FIELDS[0];
    const yField=document.getElementById('department-scatter-y')?.value||'學年超支鐘點';
    const includeZero=document.getElementById('department-scatter-zero')?.value==='include';
    const rows=departmentDistributionRows().filter(r=>Number(r.年度)===year && (includeZero || (xField==='減授總和'?departmentReductionTotal(r):departmentNumber(r,xField))!==0));
    const points=rows.map(r=>({x:xField==='減授總和'?departmentReductionTotal(r):departmentNumber(r,xField),y:departmentNumber(r,yField)})).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
    const canvas=document.getElementById('department-reduction-scatter-chart'); if(!canvas)return;
    departmentChartDestroy('reductionScatter');
    departmentState.charts.reductionScatter=new Chart(canvas.getContext('2d'),{type:'scatter',data:{datasets:[{label:`${xField} × ${yField}`,data:points,backgroundColor:'rgba(31,87,152,.65)',pointRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{type:'linear',min:0,max:10,title:{display:true,text:xField,align:'center',padding:{top:8}},ticks:{stepSize:1}},y:{type:'linear',title:{display:true,text:yField,align:'center',padding:{bottom:8}}}}}});
    const note=document.getElementById('department-scatter-count');if(note){const outside=points.filter(p=>p.x<0||p.x>10).length;note.textContent=`樣本數：${points.length} 位教師；X 軸固定 0–10，範圍外 ${outside} 位未顯示。`;}
}

function setDepartmentSalaryMode(mode) {
    departmentState.salaryMode = mode;
    document.getElementById('salary-mode-total')?.classList.toggle('bg-ntpuBlue', mode==='total');
    document.getElementById('salary-mode-total')?.classList.toggle('text-white', mode==='total');
    document.getElementById('salary-mode-average')?.classList.toggle('bg-ntpuBlue', mode==='average');
    document.getElementById('salary-mode-average')?.classList.toggle('text-white', mode==='average');
    document.getElementById('salary-mode-total')?.classList.toggle('text-gray-600', mode!=='total');
    document.getElementById('salary-mode-average')?.classList.toggle('text-gray-600', mode!=='average');
    renderDepartmentSalary();
}

function renderDepartmentSalary() {
    const isAdjunctIncl = analysisIsAdjunctIncl(departmentState.teacherType);
    if (departmentState.teacherType !== 'fulltime' && !isAdjunctIncl) {
        departmentSetNoData('department-salary-chart', 'department-salary-no-data', true);
        return;
    }
    departmentSetNoData('department-salary-chart', 'department-salary-no-data', false);
    const rows = departmentRows('salary').sort((a,b) => Number(a.__year)-Number(b.__year));
    const years = rows.map(r => r.__year);
    const average = departmentState.salaryMode === 'average';
    const fields = isAdjunctIncl ? ADJUNCT_SALARY_FIELDS : DEPARTMENT_SALARY_FIELDS;
    const colors = isAdjunctIncl ? ADJUNCT_SALARY_COLORS : DEPARTMENT_SALARY_COLORS;

    const datasets = fields.map((field, index) => {
        const color = colors[index] || '#64748b';
        return {
            label: field,
            data: rows.map(r => {
                if (!average) return departmentNumber(r, field);
                const denominator = isAdjunctIncl
                    ? departmentNumber(r, '實支教師數')
                    : departmentNumber(r, '教師人數');
                return denominator ? departmentNumber(r, field) / denominator : null;
            }),
            backgroundColor: !isAdjunctIncl && DEPARTMENT_SALARY_HATCH_FIELDS.has(field)
                ? departmentCreateHatchPattern(color)
                : color,
            borderColor: color,
            borderWidth: 1
        };
    });

    departmentMakeStackedChart('department-salary-chart','salary',years,datasets,average);
}

function updateDepartmentCourseCharts() {
    const selectedYear = document.getElementById('department-course-year-select')?.value || '114';
    const row = departmentRowForYear('course', selectedYear);
    const unit = document.getElementById('department-course-unit')?.value || '學分';
    const stat = document.getElementById('department-course-stat')?.value || 'sum';

    const prefixes = DEPARTMENT_COURSE_CATEGORIES.map(x => x.key);
    const labels = DEPARTMENT_COURSE_CATEGORIES.map(x => x.label);
    const values = prefixes.map(prefix => departmentCourseValue(row,prefix,unit,stat));

    departmentMakeBarChart(
        'department-course-chart','course',
        labels,values,
        {
            horizontal:true,
            label: unit === '堂數' || unit === '課程數量' || unit === '課程數'
                ? (stat === 'average' ? '教師平均課程數' : '課程數加總')
                : (stat === 'average' ? '教師平均' : '加總'),
            suffix:analysisUnitLabelSuffix(unit),
            suffixLabel:analysisDisplayUnit(unit)
        }
    );
}

function updateDepartmentLargeChart() {
    const canvasId = 'department-large-chart';
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;

    const selectedYear = document.getElementById('department-large-year-select')?.value || '114';
    const row = departmentRowForYear('course', selectedYear);
    const unit = document.getElementById('department-large-unit')?.value || '學分';
    const categories = DEPARTMENT_COURSE_CATEGORIES;
    const classSizes = [
        { key: '1', label: '75–89 人', color: '#156178' },
        { key: '2', label: '90–119 人', color: '#5AB5BF' },
        { key: '3', label: '120 人以上', color: '#FF8957' }
    ];

    departmentChartDestroy('large');
    const datasets = classSizes.map(size => ({
        label: size.label,
        data: categories.map(category =>
            departmentNumber(row, `${category.key}大班${unit}${size.key}`)
        ),
        backgroundColor: size.color,
        borderColor: size.color,
        borderWidth: 1,
        maxBarThickness: 34
    }));

    departmentState.charts.large = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: categories.map(category => category.label),
            datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            interaction: { mode: 'index', intersect: false, axis: 'y' },
            plugins: {
                legend: { display: true, position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: context => `${context.dataset.label}：${departmentFormat(context.parsed.x, analysisUnitLabelSuffix(unit))}`
                    }
                }
            },
            scales: {
                x: {
                    stacked: true,
                    beginAtZero: true,
                    title: { display: true, text: analysisDisplayUnit(unit) }
                },
                y: {
                    stacked: true,
                    title: { display: true, text: '課程類別' }
                }
            }
        }
    });
}

function updateDepartmentSupportChart() {
    const selectedYear = document.getElementById('department-support-year-select')?.value || '114';
    const row = departmentRowForYear('course', selectedYear);
    const unit = document.getElementById('department-support-unit')?.value || '學分';
    const prefixes = DEPARTMENT_COURSE_CATEGORIES.map(x => x.key + '支援');
    const labels = DEPARTMENT_COURSE_CATEGORIES.map(x => x.label);
    const values = prefixes.map(prefix => departmentCourseValue(row,prefix,unit,'sum'));

    departmentMakeBarChart(
        'department-support-chart','support',
        labels,values,
        {horizontal:true,label:`支援外系${analysisDisplayUnit(unit)}`,suffix:analysisUnitLabelSuffix(unit),suffixLabel:analysisDisplayUnit(unit)}
    );
}

function graduateField(row, primary, fallback=0) {
    return analysisNumber(row?.[primary] ?? fallback);
}

function renderDepartmentGraduate() {
    const rows = departmentRows('graduate').sort((a,b) => Number(a.__year)-Number(b.__year));
    const latest = rows[rows.length-1];

    const overviewLabels = ['系必修','院必修／外系列入系必修','系定選修','通識共同必修','其他','總學分數'];
    const overviewValues = latest ? [
        graduateField(latest,'系必修'),
        graduateField(latest,'院必修或外系開設列入系必修學分數'),
        graduateField(latest,'系定選修'),
        graduateField(latest,'通識共同必修'),
        graduateField(latest,'其他(含自由選修）'),
        graduateField(latest,'總學分數')
    ] : [];

    departmentMakeBarChart(
        'department-graduate-overview-chart','graduateOverview',
        overviewLabels,overviewValues,
        {horizontal:true,label:'學分',suffix:' 學分',suffixLabel:'學分'}
    );

    departmentMakeLineChart(
        'department-graduate-trend-chart','graduateTrend',
        // 明確將右圖橫軸類別標籤格式化為學年度，避免只顯示 111、112 等數字。
        rows.map(r => `${r.__year} 學年度`),
        [{label:'總學分數',data:rows.map(r => graduateField(r,'總學分數'))}],
        ' 學分'
    );
}

/* =========================================================
 * C：檢視資料
 * ========================================================= */

const dataExplorerState = {
    dataset:'teachtime',
    selectedColumns:[],
    sortField:null,
    sortDirection:'asc',
    filteredRows:[]
};

const DATA_EXPLORER_LABELS = {
    teachtime:'授課時數',
    salary:'教師鐘點費結構',
    graduate:'學士班畢業學分',
    course:'114 開課現況'
};

function dataExplorerDepartment(row) {
    return row.系所 || row.單位 || '';
}

function dataExplorerRows() {
    return analysisState.data[dataExplorerState.dataset] || [];
}

function dataExplorerAllColumns() {
    const rows = dataExplorerRows();
    const seen = new Set();
    rows.forEach(row => Object.keys(row).forEach(k => seen.add(k)));
    return [...seen];
}

function dataExplorerYears() {
    const years = analysisUnique(
        dataExplorerRows().map(r => dataExplorerState.dataset === 'course' ? 114 : Number(r.年度))
    ).sort((a,b)=>Number(a)-Number(b));
    return years;
}

function initDataExplorer() {
    if (!analysisState.loaded) return;
    const dataset = document.getElementById('data-explorer-dataset');
    if (dataset) dataset.value = dataExplorerState.dataset;
    populateDataExplorerFilters();
    renderDataExplorerColumns();
    updateDataExplorer();
}

function dataExplorerDatasetChanged() {
    dataExplorerState.dataset = document.getElementById('data-explorer-dataset').value;
    dataExplorerState.sortField = null;
    dataExplorerState.sortDirection = 'asc';
    dataExplorerState.selectedColumns = [];
    populateDataExplorerFilters();
    renderDataExplorerColumns();
    updateDataExplorer();
}

function populateDataExplorerFilters() {
    const year = document.getElementById('data-explorer-year');
    const college = document.getElementById('data-explorer-college');
    const dept = document.getElementById('data-explorer-department');
    if (!year || !college || !dept) return;

    const years = dataExplorerYears();
    year.innerHTML = `<option value="">全部</option>` + years.map(y => `<option value="${y}">${y} 學年度</option>`).join('');

    const colleges = analysisUnique(analysisState.data.affairs.map(r => r.學院));
    college.innerHTML = `<option value="">全部</option>` +
        colleges.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');

    populateDataExplorerDepartments();
}

function dataExplorerCollegeChanged() {
    populateDataExplorerDepartments();
    updateDataExplorer();
}

function populateDataExplorerDepartments() {
    const college = document.getElementById('data-explorer-college')?.value || '';
    const dept = document.getElementById('data-explorer-department');
    if (!dept) return;

    const departments = analysisUnique(
        analysisState.data.affairs
            .filter(r => !college || r.學院 === college)
            .map(r => r.系所)
    );

    dept.innerHTML = `<option value="">全部</option>` +
        departments.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
}

function renderDataExplorerColumns() {
    const container = document.getElementById('data-explorer-columns');
    if (!container) return;

    const columns = dataExplorerAllColumns();
    if (!dataExplorerState.selectedColumns.length) {
        dataExplorerState.selectedColumns = columns.slice();
    }

    dataExplorerState.selectedColumns =
        dataExplorerState.selectedColumns.filter(c => columns.includes(c));

    container.innerHTML = columns.map((column,index) => {
        const checked = dataExplorerState.selectedColumns.includes(column) ? 'checked' : '';
        return `
            <label class="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input type="checkbox" class="data-column-check" value="${escapeHtml(column)}" ${checked}
                       onchange="dataExplorerColumnsChanged()">
                <span class="text-xs text-gray-700 break-all">${escapeHtml(analysisDisplayText(column))}</span>
            </label>`;
    }).join('');
}

function dataExplorerColumnsChanged() {
    dataExplorerState.selectedColumns = [...document.querySelectorAll('.data-column-check:checked')].map(el => el.value);
    renderDataExplorerTable();
}

function selectAllDataColumns(selectAll=true) {
    const columns = dataExplorerAllColumns();
    dataExplorerState.selectedColumns = selectAll ? columns.slice() : [];
    renderDataExplorerColumns();
    renderDataExplorerTable();
}

function updateDataExplorer() {
    if (!analysisState.loaded) return;

    const yearValue = document.getElementById('data-explorer-year')?.value || '';
    const collegeValue = document.getElementById('data-explorer-college')?.value || '';
    const deptValue = document.getElementById('data-explorer-department')?.value || '';
    const searchValue = (document.getElementById('data-explorer-search')?.value || '').trim().toLowerCase();

    const rows = dataExplorerRows().filter(row => {
        const year = dataExplorerState.dataset === 'course' ? 114 : Number(row.年度);
        const department = dataExplorerDepartment(row);
        const college = analysisCollegeMap()[department] || row.學院 || '';

        return (!yearValue || Number(year) === Number(yearValue)) &&
               (!collegeValue || college === collegeValue) &&
               (!deptValue || department === deptValue) &&
               (!searchValue || department.toLowerCase().includes(searchValue));
    });

    dataExplorerState.filteredRows = rows;
    renderDataExplorerTable();

    const status = document.getElementById('data-explorer-status');
    if (status) status.textContent = `目前資料集：${DATA_EXPLORER_LABELS[dataExplorerState.dataset]}｜符合 ${rows.length} 筆`;
}

function dataExplorerSort(field) {
    if (dataExplorerState.sortField === field) {
        dataExplorerState.sortDirection = dataExplorerState.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        dataExplorerState.sortField = field;
        dataExplorerState.sortDirection = 'asc';
    }
    renderDataExplorerTable();
}

function renderDataExplorerTable() {
    const head = document.getElementById('data-explorer-head');
    const body = document.getElementById('data-explorer-body');
    const count = document.getElementById('data-explorer-count');
    if (!head || !body) return;

    const columns = dataExplorerState.selectedColumns;
    let rows = [...dataExplorerState.filteredRows];

    if (dataExplorerState.sortField) {
        const field = dataExplorerState.sortField;
        const direction = dataExplorerState.sortDirection === 'asc' ? 1 : -1;
        rows.sort((a,b) => {
            const av = a[field] ?? '';
            const bv = b[field] ?? '';
            const an = Number(av), bn = Number(bv);
            if (av !== '' && bv !== '' && Number.isFinite(an) && Number.isFinite(bn)) return (an-bn)*direction;
            return String(av).localeCompare(String(bv),'zh-Hant',{numeric:true})*direction;
        });
    }

    head.innerHTML = `<tr>${columns.map(column => {
        const arrow = dataExplorerState.sortField === column
            ? (dataExplorerState.sortDirection === 'asc' ? ' ↑' : ' ↓') : '';
        return `<th class="px-3 py-3 text-left cursor-pointer hover:bg-blue-800" onclick="dataExplorerSort(${JSON.stringify(column)})">${escapeHtml(analysisDisplayText(column))}${arrow}</th>`;
    }).join('')}</tr>`;

    body.innerHTML = rows.map(row => `<tr class="border-t border-gray-100 hover:bg-gray-50">
        ${columns.map(column => {
            const value = row[column];
            if (column === '系所' || column === '單位') {
                const dept = dataExplorerDepartment(row);
                return `<td class="px-3 py-2">
                    <button type="button" class="text-ntpuBlue hover:underline font-semibold"
                            onclick="openDepartmentAnalysis(${JSON.stringify(dept)})">
                        ${escapeHtml(String(value ?? ''))}
                    </button>
                </td>`;
            }
            const displayValue = column === '年度' && value !== undefined && value !== null && value !== ''
                ? `${String(value)} 學年度`
                : analysisDisplayText(value ?? '');
            return `<td class="px-3 py-2">${escapeHtml(displayValue)}</td>`;
        }).join('')}
    </tr>`).join('');

    if (count) count.textContent = `共 ${rows.length} 筆`;
}

function downloadDataExplorerCSV() {
    const columns = dataExplorerState.selectedColumns;
    const rows = dataExplorerState.filteredRows;

    if (!columns.length) {
        alert('請至少選擇一個顯示欄位。');
        return;
    }

    const csv = '\uFEFF' + [
        columns.map(analysisDisplayText),
        ...rows.map(row => columns.map(c => row[c] ?? ''))
    ].map(row => row.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');

    const blob = new Blob([csv], {type:'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `資料檢視_${dataExplorerState.dataset}_${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
}

/* 覆寫 A 原本的跳轉函式：跳 B 時同步更新學院與系所。 */
function openDepartmentAnalysis(department) {
    if (!department) return;

    const collegeMap = analysisCollegeMap();
    departmentState.selectedDepartment = department;
    departmentState.selectedCollege = collegeMap[department] || '';

    if (typeof switchAnalysisTab === 'function') switchAnalysisTab('department');

    initDepartmentSelectors();

    const college = document.getElementById('department-analysis-college');
    const select = document.getElementById('department-analysis-select');

    if (college) college.value = departmentState.selectedCollege;
    populateDepartmentSelector();
    if (select) select.value = department;
    departmentState.selectedDepartment = department;

    loadDepartmentAnalysis();
}

const originalLoadAnalysisData = loadAnalysisData;
loadAnalysisData = async function() {
    await originalLoadAnalysisData();
    if (!analysisState.loaded) return;
    initDepartmentSelectors();
    initDataExplorer();
    window.dispatchEvent(new Event('analysisDataLoaded'));
};

/* 使用者切到 B/C 時，若資料已完成載入就初始化。 */
const originalSwitchAnalysisTab = window.switchAnalysisTab;
window.switchAnalysisTab = function(tab) {
    if (typeof originalSwitchAnalysisTab === 'function') originalSwitchAnalysisTab(tab);
    if (!analysisState.loaded) return;

    if (tab === 'department') {
        initDepartmentSelectors();
        loadDepartmentAnalysis();
    }
    if (tab === 'data') {
        initDataExplorer();
    }
};


/* =========================================================
 * 八校教師授課與課程開授規範：頁面切換、篩選與法規索引
 * ========================================================= */
function switchCrossSchoolTab(tab) {
    const panels = {
        teaching: document.getElementById('cross-school-teaching'),
        course: document.getElementById('cross-school-course'),
        'law-index': document.getElementById('cross-school-law-index')
    };
    Object.entries(panels).forEach(([key, panel]) => {
        if (panel) panel.classList.toggle('hidden', key !== tab);
    });
    document.querySelectorAll('.cross-school-tab').forEach(button => {
        const active = button.dataset.crossTab === tab;
        button.classList.toggle('active', active);
        button.classList.toggle('bg-white', active);
        button.classList.toggle('text-ntpuBlue', active);
        button.classList.toggle('shadow-sm', active);
        button.classList.toggle('text-gray-600', !active);
    });
}

function filterCrossSchoolTable(type) {
    const select = document.getElementById(`cross-${type}-school-filter`);
    const table = document.getElementById(`cross-${type}-table`);
    if (!select || !table) return;
    const selected = select.value;
    table.querySelectorAll('tr[data-school]').forEach(row => {
        row.classList.toggle('hidden', selected !== 'all' && row.dataset.school !== selected);
    });
}

function filterCrossLawIndex() {
    const school = document.getElementById('cross-law-school')?.value || 'all';
    const keyword = (document.getElementById('cross-law-keyword')?.value || '').trim().toLocaleLowerCase();
    document.querySelectorAll('#cross-law-index-list [data-school]').forEach(item => {
        const schoolMatch = school === 'all' || item.dataset.school === school;
        const titleMatch = !keyword || (item.dataset.law || '').toLocaleLowerCase().includes(keyword) || item.textContent.toLocaleLowerCase().includes(keyword);
        item.classList.toggle('hidden', !(schoolMatch && titleMatch));
    });
}

function openLawInPage10(id) {
    if (typeof switchTab === 'function') switchTab('page10');
    window.setTimeout(() => {
        const target = document.getElementById(id);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            target.classList.add('ring-2', 'ring-ntpuGold');
            window.setTimeout(() => target.classList.remove('ring-2', 'ring-ntpuGold'), 1800);
        }
    }, 80);
}

document.addEventListener('DOMContentLoaded', () => {
    switchCrossSchoolTab('teaching');
    filterCrossSchoolTable('teaching');
    filterCrossSchoolTable('course');
    filterCrossLawIndex();
});
