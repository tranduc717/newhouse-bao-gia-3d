import { MENU } from '../menu';
export default function Placeholder({ route }: { route: string }) {
  const m = MENU.find(x => x.path === route);
  return <div className="mx-auto max-w-xl p-8 text-center">
    <h1 className="text-xl font-bold text-navy">{m?.label ?? 'Không tìm thấy trang'}</h1>
    <p className="mt-2 text-navy/70">{m ? 'Trang này đang được hoàn thiện.' : 'Địa chỉ không có trong mục lục.'} Xem <a className="text-brick underline" href="#">Tổng quan</a>, <a className="text-brick underline" href="#du-toan">Dự toán chi tiết</a> hoặc <a className="text-brick underline" href="#mo-hinh-3d">Mô hình 3D</a>.</p>
  </div>;
}
