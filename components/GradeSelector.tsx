import React from 'react';
import { GradeLevel } from '../types';
import { GRADES } from '../constants';
import { GraduationCap, Check } from 'lucide-react';

interface GradeSelectorProps {
  selectedGrade: GradeLevel;
  onSelect: (grade: GradeLevel) => void;
}

const GradeSelector: React.FC<GradeSelectorProps> = ({ selectedGrade, onSelect }) => {
  const activeDescription = GRADES.find(g => g.level === selectedGrade)?.description;

  return (
    <div className="w-full bg-white/80 backdrop-blur-md border-b border-gray-200 p-4 sticky top-0 z-20 shadow-sm transition-all">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-100 rounded-lg text-blue-600">
                   <GraduationCap size={20} />
                </div>
                <div>
                    <h1 className="font-bold text-gray-800 text-lg leading-tight">Trợ Lý Toán THCS</h1>
                    <p className="text-xs text-gray-500">Chọn lớp để AI giải chính xác hơn</p>
                </div>
            </div>
        </div>
        
        <div className="grid grid-cols-4 gap-2 md:gap-4">
          {GRADES.map((grade) => {
            const isSelected = selectedGrade === grade.level;
            return (
              <button
                key={grade.level}
                onClick={() => onSelect(isSelected ? null : (grade.level as GradeLevel))}
                className={`
                  relative flex flex-col items-center justify-center py-2 px-1 sm:py-3 rounded-xl transition-all duration-300 border
                  ${isSelected 
                    ? `${grade.activeColor} shadow-md transform -translate-y-0.5` 
                    : `${grade.color} hover:shadow-sm`
                  }
                `}
              >
                {isSelected && (
                    <div className="absolute -top-2 -right-2 bg-white text-green-600 rounded-full p-0.5 shadow-sm border border-gray-100">
                        <Check size={14} strokeWidth={3} />
                    </div>
                )}
                <span className="text-base sm:text-lg font-bold">
                  {grade.level}
                </span>
                <span className="text-[10px] uppercase tracking-wider opacity-80 font-semibold">
                  Lớp
                </span>
              </button>
            );
          })}
        </div>
        
        <div className={`mt-3 overflow-hidden transition-all duration-300 ${selectedGrade ? 'max-h-12 opacity-100' : 'max-h-0 opacity-0'}`}>
            {selectedGrade && (
                <div className="text-xs sm:text-sm text-blue-800 bg-blue-50/80 px-3 py-2 rounded-lg border border-blue-100 flex items-center justify-center text-center">
                    <span>🎯 <strong>Trọng tâm Lớp {selectedGrade}:</strong> {activeDescription}</span>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default GradeSelector;