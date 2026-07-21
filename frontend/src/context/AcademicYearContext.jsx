import { createContext, useContext, useState, useEffect } from 'react';
import { getAnneesAcademiques } from '../api/dashboardApi';
import { toast } from 'react-toastify';

const AcademicYearContext = createContext();

function getAcademicYearId() {
  const now = new Date();
  const isAfterSecondWeekOfSeptember =
    now.getMonth() > 8 || (now.getMonth() === 8 && now.getDate() >= 1);
  const year = isAfterSecondWeekOfSeptember ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}-${year + 1}`;
}

export function AcademicYearProvider({ children }) {
  const [listesAnneesAcademiques, setListesAnneesAcademiques] = useState([]);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const [anneesLoaded, setAnneesLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadYears() {
      try {
        const anneesData = await getAnneesAcademiques();
        if (cancelled) return;
        const validAnnees = Array.isArray(anneesData) ? anneesData : [];
        if (validAnnees.length > 0) {
          setListesAnneesAcademiques(validAnnees);
          const defaultYear =
            validAnnees.find((item) => item.libelle === getAcademicYearId()) ||
            validAnnees[0];
          if (defaultYear) setSelectedAcademicYear(String(defaultYear.id));
        }
      } catch {
        if (!cancelled) toast.error("Impossible de charger les années académiques");
      } finally {
        if (!cancelled) setAnneesLoaded(true);
      }
    }
    loadYears();
    return () => { cancelled = true; };
  }, []);

  return (
    <AcademicYearContext.Provider
      value={{
        listesAnneesAcademiques,
        selectedAcademicYear,
        setSelectedAcademicYear,
        anneesLoaded
      }}
    >
      {children}
    </AcademicYearContext.Provider>
  );
}

export function useAcademicYear() {
  return useContext(AcademicYearContext);
}
