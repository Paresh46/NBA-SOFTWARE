import React, { useState } from "react";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { saveAs } from "file-saver";

interface FormState {
  date: string;
  eventName: string;
  eventDate: string;
  resourcePerson: string;
  objectives: string;
  outcomes: string;
  participants: string;
}

const steps = ["Event Information", "Content Details", "Review & Download"];

const DocxEditor: React.FC = () => {
  const [form, setForm] = useState<FormState>({
    date: "",
    eventName: "",
    eventDate: "",
    resourcePerson: "",
    objectives: "",
    outcomes: "",
    participants: "",
  });

  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleDownload() {
    setIsLoading(true);
    try {
      const res = await fetch("/templates/template.docx");
      if (!res.ok) throw new Error(`Template fetch failed: ${res.statusText}`);
      const arrayBuffer = await res.arrayBuffer();

      const zip = new PizZip(arrayBuffer);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
      });

      doc.setData(form);
      doc.render();

      const out = doc.getZip().generate({
        type: "blob",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });

      saveAs(out, `Event-Report-${form.eventName || "document"}.docx`);
    } catch (err) {
      console.error("Document generation failed:", err);
      alert("Failed to create document. Check console for details.");
    } finally {
      setIsLoading(false);
    }
  }

  function nextStep() {
    if (currentStep < steps.length - 1) setCurrentStep((s) => s + 1);
  }

  function prevStep() {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  }

  const StepIndicator = () => (
    <div className="mb-8">
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-4 left-0 right-0 h-1 bg-gray-200 -z-10">
          <div 
            className="h-1 bg-blue-600 transition-all duration-300 ease-in-out"
            style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
          ></div>
        </div>
        
        {steps.map((label, idx) => (
          <div key={label} className="flex flex-col items-center z-10">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300
                ${idx <= currentStep 
                  ? "bg-blue-600 border-blue-600 text-white" 
                  : "bg-white border-gray-300 text-gray-500"
                }`}
            >
              {idx + 1}
            </div>
            <span
              className={`mt-3 text-sm font-medium hidden sm:block ${
                idx <= currentStep ? "text-blue-600" : "text-gray-500"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return form.date && form.eventName && form.eventDate && form.resourcePerson;
      case 1:
        return form.objectives && form.outcomes;
      case 2:
        return form.participants;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Event Report Generator
          </h1>
          <p className="text-gray-600">
            Create professional event documentation in minutes
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-8">
            <StepIndicator />

            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
              {/* Step 1: Event Information */}
              {currentStep === 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
                  <div className="md:col-span-2">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                      Event Details
                    </h3>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Report Date *
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Date *
                    </label>
                    <input
                      type="date"
                      name="eventDate"
                      value={form.eventDate}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Event Name *
                    </label>
                    <input
                      type="text"
                      name="eventName"
                      value={form.eventName}
                      onChange={handleChange}
                      placeholder="e.g. Expert Talk on Project Guidance and Career Opportunities"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Resource Person *
                    </label>
                    <input
                      type="text"
                      name="resourcePerson"
                      value={form.resourcePerson}
                      onChange={handleChange}
                      placeholder="e.g. Mr. Santosh Nikam, Senior Project Manager"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Content Details */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-fadeIn">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                    Event Content
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Objectives *
                    </label>
                    <textarea
                      name="objectives"
                      value={form.objectives}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Describe the main objectives and goals of this event..."
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Outcomes & Learnings *
                    </label>
                    <textarea
                      name="outcomes"
                      value={form.outcomes}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Summarize the key outcomes, takeaways, and learnings..."
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Review & Download */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-fadeIn">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                    Final Details & Download
                  </h3>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Participants *
                    </label>
                    <input
                      type="text"
                      name="participants"
                      value={form.participants}
                      onChange={handleChange}
                      placeholder="e.g. Third Year IT Students (65 participants)"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                  </div>

                  {/* Review Summary */}
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                    <h4 className="font-semibold text-gray-800 mb-4 text-lg">Event Summary</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-3">
                        <div>
                          <span className="font-medium text-gray-600">Report Date:</span>
                          <p className="text-gray-800">{form.date || "Not specified"}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Event Name:</span>
                          <p className="text-gray-800">{form.eventName || "Not specified"}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Event Date:</span>
                          <p className="text-gray-800">{form.eventDate || "Not specified"}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Resource Person:</span>
                          <p className="text-gray-800">{form.resourcePerson || "Not specified"}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <span className="font-medium text-gray-600">Participants:</span>
                          <p className="text-gray-800">{form.participants || "Not specified"}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Objectives:</span>
                          <p className="text-gray-800 line-clamp-2">{form.objectives || "Not specified"}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">Outcomes:</span>
                          <p className="text-gray-800 line-clamp-2">{form.outcomes || "Not specified"}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center pt-6 border-t border-gray-200">
                <div>
                  {currentStep > 0 && (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="px-6 py-3 rounded-lg bg-white border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors shadow-sm"
                    >
                      ← Back
                    </button>
                  )}
                </div>

                <div className="flex items-center space-x-4">
                  {currentStep < steps.length - 1 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      disabled={!isStepValid()}
                      className="px-8 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center"
                    >
                      Continue →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleDownload}
                      disabled={!isStepValid() || isLoading}
                      className="px-8 py-3 rounded-lg bg-green-600 text-white font-medium hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center min-w-32 justify-center"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                          Generating...
                        </>
                      ) : (
                        "Download Report"
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Step Progress */}
              <div className="text-center text-sm text-gray-500">
                Step {currentStep + 1} of {steps.length}
              </div>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-gray-500 text-sm">
          Professional Event Reporting System • All data is processed securely
        </div>
      </div>
    </div>
  );
};

export default DocxEditor;