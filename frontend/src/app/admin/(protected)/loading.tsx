export default function AdminSectionLoading() {
  return (
    <div className="hh-admin-loading" aria-busy="true" aria-label="Đang tải dữ liệu quản trị">
      <div className="hh-admin-skel-head">
        <div className="hh-admin-skel-block" style={{ width: '240px', height: '28px' }} />
        <div className="hh-admin-skel-block" style={{ width: '360px', maxWidth: '80%', height: '14px' }} />
      </div>
      <div className="hh-admin-skel-cards">
        <div className="hh-admin-skel-card" />
        <div className="hh-admin-skel-card" />
        <div className="hh-admin-skel-card" />
        <div className="hh-admin-skel-card" />
      </div>
      <div className="hh-admin-skel-panel" />
    </div>
  );
}
