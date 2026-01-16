import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, Check, FileText, Calendar, User, Link as LinkIcon, Building2, Globe } from 'lucide-react';
import { VersionType } from '../types';

export const ContractUpload: React.FC = () => {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate upload delay
    setTimeout(() => {
        navigate('/contracts/10001');
    }, 600);
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 mb-12">
      <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
             <FileText className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900">新建合同版本</h1>
      </div>
      <p className="text-neutral-500 mb-8 ml-14">录入新的合同文件、关联项目信息及资金方案，系统将自动建立版本索引。</p>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl border border-neutral-200 shadow-sm grid grid-cols-12 gap-8">
        
        {/* Left Column: File Upload */}
        <div className="col-span-5">
            <label className="block text-sm font-medium text-neutral-700 mb-2">合同源文件 (Raw/Translate)</label>
            <div 
                className={`h-64 border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-colors ${
                    isDragging ? 'border-primary-500 bg-primary-50' : 'border-neutral-300 hover:border-primary-400'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {file ? (
                    <div className="text-center animate-in fade-in zoom-in">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Check className="w-6 h-6" />
                        </div>
                        <p className="font-medium text-neutral-900 text-sm break-all">{file.name}</p>
                        <p className="text-xs text-neutral-500 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                        <button 
                            type="button"
                            onClick={() => setFile(null)}
                            className="text-xs text-red-500 hover:text-red-600 font-medium mt-4 underline"
                        >
                            移除文件
                        </button>
                    </div>
                ) : (
                    <div className="text-center">
                        <div className="w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-3 text-neutral-400">
                            <UploadCloud className="w-5 h-5" />
                        </div>
                        <p className="font-medium text-neutral-900 text-sm">拖拽或点击上传</p>
                        <p className="text-xs text-neutral-400 mt-1 mb-3">PDF, Word</p>
                        <div className="relative">
                            <input 
                                type="file" 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                onChange={handleFileChange}
                                accept=".pdf,.docx,.doc"
                            />
                            <span className="bg-white border border-neutral-300 text-neutral-700 hover:bg-neutral-50 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shadow-sm">
                                选择文件
                            </span>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-6">
                 <label className="block text-sm font-medium text-neutral-700 mb-2 flex items-center gap-2">
                    <LinkIcon className="w-4 h-4" />
                    BDQ 文档链接
                 </label>
                 <input 
                    type="url" 
                    placeholder="https://feishu.cn/docs/..." 
                    className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" 
                 />
                 <p className="text-xs text-neutral-400 mt-1">关联飞书 BDQ 文档以辅助主体一致性审查。</p>
            </div>
        </div>

        {/* Right Column: Metadata */}
        <div className="col-span-7 space-y-5">
            <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">项目名称 (Project Name) <span className="text-red-500">*</span></label>
                <input required type="text" placeholder="例如：BVB 欧洲收单项目" className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">合同名称 <span className="text-red-500">*</span></label>
                    <input required type="text" placeholder="协议标题" className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">合同类型</label>
                    <select className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm bg-white">
                        <option>Master Service Agreement</option>
                        <option>Non-Disclosure Agreement</option>
                        <option>Addendum / Amendment</option>
                        <option>SOW</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">版本号</label>
                    <input type="number" defaultValue={1} min={1} className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">版本类型</label>
                    <select className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm bg-white">
                        <option value={VersionType.Draft}>Draft (草稿)</option>
                        <option value={VersionType.Revised}>Revised (修订)</option>
                        <option value={VersionType.Final}>Final (定稿)</option>
                    </select>
                </div>
            </div>

            {/* Region & Entity */}
            <div className="grid grid-cols-3 gap-4">
                 <div className="col-span-1">
                    <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-neutral-500"/> 国家/地区
                    </label>
                    <select className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm bg-white">
                        <option value="SG">Singapore (SG)</option>
                        <option value="EU">Europe (EU)</option>
                        <option value="HK">Hong Kong (HK)</option>
                        <option value="ID">Indonesia (ID)</option>
                        <option value="VN">Vietnam (VN)</option>
                        <option value="JP">Japan (JP)</option>
                    </select>
                </div>
                <div className="col-span-2">
                    <label className="block text-sm font-medium text-neutral-700 mb-1">我方实体 (Business Entity)</label>
                    <input type="text" placeholder="TechDesign SG..." className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">交易对手 (Counterparty)</label>
                    <input type="text" placeholder="Partner Inc..." className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">资金方案编码 (Fund Plan)</label>
                    <div className="relative">
                        <input type="text" placeholder="FP_2025_..." className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm font-mono" />
                        <Building2 className="absolute left-3 top-2.5 w-4 h-4 text-neutral-400" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">负责人 (POC) <span className="text-red-500">*</span></label>
                    <div className="relative">
                        <input required type="text" className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" />
                        <User className="absolute left-3 top-2.5 w-4 h-4 text-neutral-400" />
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">审核截止日期</label>
                    <div className="relative">
                        <input type="date" className="w-full pl-9 px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none text-sm" />
                        <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-neutral-400" />
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t border-neutral-100 flex justify-end">
                <button 
                    type="submit"
                    disabled={!file}
                    className="bg-neutral-900 hover:bg-black disabled:bg-neutral-300 disabled:cursor-not-allowed text-white px-8 py-2.5 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
                >
                    <Check className="w-4 h-4" />
                    保存并创建
                </button>
            </div>
        </div>

      </form>
    </div>
  );
};