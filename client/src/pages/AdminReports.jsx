import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/ui/Button';
import { studentService } from '../services/studentService';

const AdminReports = () => {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [dateRange, setDateRange] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [exporting, setExporting] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setUploadResult(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await studentService.bulkUpload(formData);
      setUploadResult({ success: true, ...res.data });
    } catch (err) {
      setUploadResult({ success: false, message: err.response?.data?.message || 'Upload failed', errors: err.response?.data?.errors });
    } finally {
      setUploading(false);
    }
  };

  const handleExport = async (format) => {
    setExporting(true);
    try {
      const { attendanceService } = await import('../services/attendanceService');
      const res = await attendanceService.exportAttendance({ department, format });
      const blob = new Blob([res.data], {
        type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `UniSmart_Attendance_Report.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <DashboardLayout title="Reports & Data">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Bulk Upload */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <nav className="flex items-center gap-1 text-on-surface-variant mb-1">
                <span className="text-label-sm">Students</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                <span className="text-label-sm text-primary">Bulk Upload</span>
              </nav>
              <h2 className="text-headline-lg font-headline-lg text-on-surface">Bulk Student Enrollment</h2>
              <p className="text-body-md text-on-surface-variant mt-1">Upload student records via Excel or CSV file.</p>
            </div>
            <button className="flex items-center gap-2 border border-primary text-primary px-4 py-2.5 rounded-xl text-label-md hover:bg-primary-fixed transition-all">
              <span className="material-symbols-outlined">download</span>
              Download Template
            </button>
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              dragging ? 'border-primary bg-primary-fixed/30 ring-4 ring-primary/10' : 'border-outline-variant hover:border-primary bg-surface'
            }`}
            onClick={() => document.getElementById('file-input').click()}
          >
            <div className={`w-16 h-16 ${dragging ? 'bg-primary' : 'bg-primary-fixed'} rounded-full flex items-center justify-center text-primary mb-4 transition-all ${dragging ? 'scale-110' : ''}`}>
              <span className={`material-symbols-outlined text-4xl ${dragging ? 'text-white' : ''}`} style={{ fontVariationSettings: "'FILL' 1" }}>cloud_upload</span>
            </div>
            <h3 className="text-headline-sm font-headline-sm text-on-surface mb-2">
              {file ? file.name : 'Click or drag file to upload'}
            </h3>
            <p className="text-body-sm text-on-surface-variant">Supported formats: .csv, .xls, .xlsx (Max 10MB)</p>
            <input
              type="file"
              id="file-input"
              accept=".csv,.xls,.xlsx"
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />
            {file && (
              <div className="mt-4 flex items-center gap-2 bg-primary-fixed px-4 py-2 rounded-lg text-on-primary-fixed text-label-md">
                <span className="material-symbols-outlined text-[18px]">description</span>
                {file.name} ({(file.size / 1024).toFixed(0)} KB)
              </div>
            )}
            {!file && (
              <button
                onClick={(e) => { e.stopPropagation(); document.getElementById('file-input').click(); }}
                className="mt-4 bg-primary text-on-primary px-6 py-2.5 rounded-xl text-label-md hover:shadow-md transition-all"
              >
                Select Files
              </button>
            )}
          </div>

          {file && (
            <Button icon="upload" loading={uploading} onClick={handleUpload} className="w-full">
              {uploading ? 'Processing...' : 'Upload & Enroll Students'}
            </Button>
          )}

          {/* Guidelines */}
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-5">
            <h4 className="text-label-md font-medium text-on-surface mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">info</span>
              Upload Guidelines
            </h4>
            <ul className="space-y-2">
              {[
                'Ensure columns match the provided template.',
                'Enrollment Year must be in YYYY format.',
                'Duplicate Student IDs will be flagged as errors.',
                'Email must be a valid university domain.',
              ].map(tip => (
                <li key={tip} className="flex items-start gap-2 text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px] text-primary mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Status + Export */}
        <div className="lg:col-span-5 space-y-6">
          {/* Upload Status */}
          <div className="bg-white border border-outline-variant rounded-xl overflow-hidden shadow-sm">
            <div className="px-5 py-3 border-b border-outline-variant bg-surface-container-lowest flex justify-between items-center">
              <h3 className="text-label-md font-medium text-on-surface">Upload Status</h3>
              <span className="text-label-sm text-on-surface-variant">Real-time</span>
            </div>

            <div className="p-0">
              {uploading && (
                <div className="p-5 border-b border-outline-variant bg-primary-fixed/30 animate-pulse2">
                  <div className="flex justify-between mb-2">
                    <div>
                      <p className="text-label-md font-medium">{file?.name}</p>
                      <p className="text-label-sm text-on-surface-variant">Processing records...</p>
                    </div>
                  </div>
                  <div className="w-full bg-outline-variant h-2 rounded-full overflow-hidden">
                    <div className="bg-primary h-full rounded-full w-3/4 animate-pulse2" />
                  </div>
                </div>
              )}

              {uploadResult && (
                <div className={`p-5 border-b border-outline-variant ${uploadResult.success ? '' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${uploadResult.success ? 'bg-secondary-container text-secondary' : 'bg-error-container text-error'}`}>
                      <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {uploadResult.success ? 'check_circle' : 'warning'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-label-md font-medium">{file?.name}</p>
                      <p className={`text-body-sm mt-1 ${uploadResult.success ? 'text-secondary' : 'text-error'}`}>
                        {uploadResult.success
                          ? `Success: ${uploadResult.enrolled} students enrolled.`
                          : `Failed: ${uploadResult.message}`}
                      </p>
                      {uploadResult.errors?.map((err, i) => (
                        <div key={i} className="mt-2 text-[12px] bg-error-container/50 p-2 rounded border border-error/10">
                          {err}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!uploading && !uploadResult && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <span className="material-symbols-outlined text-4xl text-outline-variant mb-2">history</span>
                  <p className="text-label-md text-on-surface-variant">No recent uploads</p>
                </div>
              )}
            </div>
          </div>

          {/* Attendance Report Export */}
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary">settings_input_component</span>
              <h3 className="text-headline-sm font-headline-sm text-on-surface">Export Attendance Report</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-label-md text-on-surface-variant block mb-2">Date Range</label>
                <input
                  type="text"
                  value={dateRange}
                  onChange={e => setDateRange(e.target.value)}
                  placeholder="Jan 01, 2024 – May 30, 2024"
                  className="input-field"
                />
              </div>
              <div>
                <label className="text-label-md text-on-surface-variant block mb-2">Department</label>
                <select value={department} onChange={e => setDepartment(e.target.value)} className="input-field">
                  {['Computer Science & Engineering', 'Electronics & Communication', 'Mechanical Engineering', 'Mathematics'].map(d => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>

              {/* Quick stats */}
              <div className="p-4 bg-white rounded-xl border border-outline-variant">
                <p className="text-label-sm text-on-surface-variant mb-2">Overall Attendance Rate</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-headline-xl font-headline-xl text-primary">92.4%</span>
                  <span className="text-body-sm text-secondary flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">trending_up</span>
                    +1.2%
                  </span>
                </div>
                <div className="w-full bg-outline-variant/30 h-2 rounded-full mt-2 overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: '92.4%' }} />
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleExport('xlsx')}
                  disabled={exporting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 border border-outline text-on-surface-variant hover:bg-surface-container-high rounded-xl text-label-md transition-all"
                >
                  <span className="material-symbols-outlined">description</span>
                  Export Excel
                </button>
                <button
                  onClick={() => handleExport('pdf')}
                  disabled={exporting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary text-on-primary hover:opacity-90 rounded-xl text-label-md transition-all shadow-sm"
                >
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>picture_as_pdf</span>
                  {exporting ? 'Exporting...' : 'Generate PDF'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminReports;
