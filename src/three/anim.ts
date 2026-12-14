/** Trạng thái chuyển cảnh dùng chung trong khung 3D (A8): 0 → 1, chạy khoảng `scene.transition_s` (0,6 s).
 *  frameloop="demand": Animator chỉ xin vẽ khung mới khi giá trị còn đang chạy, đứng yên thì 0 khung vẽ lại. */
export const anim = { night: 0, nightTarget: 0, plan: 0, planTarget: 0 };
export const ease = (t: number) => t * t * (3 - 2 * t);
