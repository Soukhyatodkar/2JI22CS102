import React, { createContext, useReducer, useContext, useEffect } from 'react';
import { loadLinks, saveLinks } from '../utils/storage';
import logger from '../utils/logger';

const LinksStateContext = createContext([]);
const LinksDispatchContext = createContext(() => {});

function reducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return action.payload || [];
    case 'ADD_LINKS':
      return [...state, ...action.payload];
    case 'UPDATE_LINK':
      return state.map(l => (l.id === action.payload.id ? action.payload : l));
    case 'REPLACE_ALL':
      return action.payload;
    default:
      return state;
  }
}

export function LinksProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, []);

  useEffect(() => {
    const existing = loadLinks();
    dispatch({ type: 'INIT', payload: existing });
  }, []);

  useEffect(() => {
    saveLinks(state);
  }, [state]);

  const dispatchWithLog = (action) => {
    // log intent
    try {
      const preview = { type: action.type, payloadSummary: action.payload && (action.payload.length ? action.payload.length : action.payload.id || 'obj') };
      logger.log('ACTION', preview);
    } catch (e) {
      console.error(e);
    }
    dispatch(action);
  };

  return (
    <LinksStateContext.Provider value={state}>
      <LinksDispatchContext.Provider value={dispatchWithLog}>
        {children}
      </LinksDispatchContext.Provider>
    </LinksStateContext.Provider>
  );
}

export const useLinksState = () => useContext(LinksStateContext);
export const useLinksDispatch = () => useContext(LinksDispatchContext);
