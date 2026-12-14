/**
 * 多科目课程注册表
 * 以后新增任何期末科目，只需要：
 * 1. 复制一份 courses/net-2026.js 改成新科目文件（如 courses/os-2026.js）
 * 2. 在 index.html 里引入该 <script>
 * 3. 文件末尾调用 window.ExamSprint.registerCourse({...}) 即可自动出现在科目切换列表！
 */
window.ExamSprint = window.ExamSprint || {
  courses: [],
  labs: {},
  lessonDrills: {},
  registerCourse: function (courseObj) {
    var idx = this.courses.findIndex(function (c) { return c.id === courseObj.id; });
    if (idx >= 0) this.courses[idx] = courseObj;
    else this.courses.push(courseObj);
  },
  registerLabs: function (courseId, labRenderers) {
    this.labs[courseId] = labRenderers;
  },
  registerLessonDrills: function (courseId, drillMap) {
    this.lessonDrills[courseId] = drillMap || {};
  }
};
