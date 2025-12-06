import React, { useEffect, useState, Suspense } from 'react';
import {
    IrisGrid,
    IrisGridModelFactory,
} from "@deephaven/iris-grid";
// Import CSS directly using relative path to node_modules
// This is needed because package exports don't include CSS files
import "../../node_modules/@deephaven/iris-grid/dist/IrisGrid.css";
import "../../node_modules/@deephaven/grid/dist/Grid.css";

interface DeephavenTableProps {
  serverUrl?: string;
  tableName: string;
  authToken?: string;
}

// Function to load the DeepHaven JS API from the server using dynamic import
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const loadDeephavenApi = async (serverUrl: string): Promise<any> => {
  // Use dynamic import to load the module as per DeepHaven documentation
  // https://deephaven.io/core/docs/how-to-guides/use-jsapi/
  const dh = await import(/* @vite-ignore */ `${serverUrl}/jsapi/dh-core.js`);
  return dh.default || dh;
};

const DeephavenTable = ({
  serverUrl = 'http://montunoblenumbat2404:10000',
  tableName ='source',
  authToken = 'test123' // Default PSK token, can be overridden
}: DeephavenTableProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [model, setModel] = useState<any | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [dh, setDh] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Debug: Inspect DOM after render and check grid component
  useEffect(() => {
    if (model && dh && containerRef.current) {
      // Wait longer for React to fully render the IrisGrid component
      setTimeout(() => {
        const gridElement = containerRef.current?.querySelector('.iris-grid');
        const gridWrapper = containerRef.current?.querySelector('.grid-wrapper');
        const gridCanvas = containerRef.current?.querySelector('canvas');
        const allElements = containerRef.current?.querySelectorAll('*');
        
        console.log('=== DOM Inspection ===');
        console.log('Container element:', containerRef.current);
        console.log('Container dimensions:', {
          width: containerRef.current?.offsetWidth,
          height: containerRef.current?.offsetHeight
        });
        console.log('Grid element (.iris-grid):', gridElement);
        console.log('Grid wrapper (.grid-wrapper):', gridWrapper);
        console.log('Canvas found:', gridCanvas);
        console.log('All child elements:', allElements);
        
        if (gridElement) {
          const styles = window.getComputedStyle(gridElement);
          console.log('Grid computed styles:', {
            display: styles.display,
            width: styles.width,
            height: styles.height,
            visibility: styles.visibility,
            opacity: styles.opacity
          });
        }
        
        if (gridCanvas) {
          const canvasStyles = window.getComputedStyle(gridCanvas);
          console.log('Canvas computed styles:', {
            display: canvasStyles.display,
            width: canvasStyles.width,
            height: canvasStyles.height,
            visibility: canvasStyles.visibility
          });
          console.log('Canvas dimensions:', {
            width: gridCanvas.width,
            height: gridCanvas.height
          });
          
          // Check if canvas has content
          const ctx = gridCanvas.getContext('2d');
          if (ctx) {
            const imageData = ctx.getImageData(0, 0, Math.min(100, gridCanvas.width), Math.min(100, gridCanvas.height));
            const hasContent = imageData.data.some((val, idx) => idx % 4 !== 3 && val !== 0); // Check if any non-alpha pixel is non-zero
            console.log('Canvas has drawn content:', hasContent);
            console.log('Canvas context:', ctx);
            
            // Check if model has dh property (component gets dh from model)
            if (model) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              console.log('Model dh property:', (model as any).dh);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              console.log('Model originalModel:', (model as any).originalModel);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              if ((model as any).model) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                console.log('Underlying model dh:', ((model as any).model as any).dh);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                console.log('Underlying model type:', ((model as any).model as any).constructor?.name);
              }
            }
            
            // Try to trigger rendering
            if (!hasContent) {
              console.log('Canvas is blank, attempting to trigger render');
              
              // Try various events to trigger rendering
              gridCanvas.focus();
              gridCanvas.dispatchEvent(new Event('focus', { bubbles: true }));
              gridCanvas.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
              gridCanvas.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
              
              // Try resize event
              window.dispatchEvent(new Event('resize'));
              
              // Check again after a delay
              setTimeout(() => {
                const newImageData = ctx.getImageData(0, 0, Math.min(100, gridCanvas.width), Math.min(100, gridCanvas.height));
                const newHasContent = newImageData.data.some((val, idx) => idx % 4 !== 3 && val !== 0);
                console.log('Canvas has content after events:', newHasContent);
                if (!newHasContent) {
                  console.warn('Grid canvas is still blank. Possible issues:');
                  console.warn('1. Model may not be properly connected to the grid');
                  console.warn('2. Grid renderer may not be initializing');
                  console.warn('3. There may be a React lifecycle timing issue');
                  console.warn('4. Model may be missing dh property');
                }
              }, 500);
              
              // Check one more time after even longer delay
              setTimeout(() => {
                const finalImageData = ctx.getImageData(0, 0, Math.min(100, gridCanvas.width), Math.min(100, gridCanvas.height));
                const finalHasContent = finalImageData.data.some((val, idx) => idx % 4 !== 3 && val !== 0);
                console.log('Canvas has content after events (3s delay):', finalHasContent);
                if (!finalHasContent) {
                  console.error('CRITICAL: Grid canvas is still blank after 3 seconds. The grid renderer is not painting.');
                }
              }, 3000);
            }
          } else {
            console.log('Could not get canvas context');
          }
          
          // Check for any error messages or loading states
          const loadingElements = containerRef.current?.querySelectorAll('[class*="loading"], [class*="pending"], [class*="error"]');
          if (loadingElements && loadingElements.length > 0) {
            console.log('Found loading/pending/error elements:', loadingElements);
          }
        }
      }, 500);
    }
  }, [model, dh]);

  useEffect(() => {
    let isMounted = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let client: any = null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let connection: any = null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let ide: any = null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let currentModel: any = null;

    const connectAndFetchTable = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load the DeepHaven API from the server using dynamic import
        // Following the official documentation: https://deephaven.io/core/docs/how-to-guides/use-jsapi/
        const dhApi = await loadDeephavenApi(serverUrl);

        if (!isMounted) return;

        // Store dh for use in IrisGrid
        setDh(dhApi);

        // Create a CoreClient as per documentation
        client = new dhApi.CoreClient(serverUrl);

        // Authenticate using PSK (Pre-Shared Key) authentication
        await client.login({
          type: 'io.deephaven.authentication.psk.PskAuthenticationHandler',
          token: authToken,
        });

        if (!isMounted) return;

        // Get the IdeConnection instance
        connection = await client.getAsIdeConnection();

        if (!isMounted) return;

        // Start a console session (default is 'python')
        ide = await connection.startSession('python');

        if (!isMounted) return;

        // Get the table by name
        const fetchedTable = await ide.getTable(tableName);

        if (!isMounted) return;

        // Table fetched successfully

        // Create an IrisGridModel from the table
        // makeModel requires dh as the first parameter
        currentModel = await IrisGridModelFactory.makeModel(dhApi, fetchedTable);
        
        // Verify the model has dh property (component gets dh from model)
        if (!currentModel.dh) {
          console.warn('Model does not have dh property, setting it...');
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (currentModel as any).dh = dhApi;
        }
        console.log('Model dh property after creation:', currentModel.dh);

        if (!isMounted) {
          currentModel?.close();
          return;
        }

        // Model created successfully
        console.log('Model created:', currentModel);
        console.log('Model type:', currentModel.constructor?.name);
        console.log('Model rowCount:', currentModel.rowCount);
        console.log('Model columnCount:', currentModel.columnCount);
        console.log('Model columns:', currentModel.columns);
        
        // Check if this is a proxy model and access underlying model
        let underlyingModel = currentModel;
        if (currentModel.model) {
          underlyingModel = currentModel.model;
          console.log('Found underlying model:', underlyingModel);
          console.log('Underlying model type:', underlyingModel.constructor?.name);
        }
        
        // Check model state on both proxy and underlying model
        const modelState = {
          proxy: {
            isReady: currentModel.isReady,
            isClosed: currentModel.isClosed,
            isPending: currentModel.isPending,
            hasPendingData: currentModel.hasPendingData,
            state: currentModel.state
          },
          underlying: {
            isReady: underlyingModel.isReady,
            isClosed: underlyingModel.isClosed,
            isPending: underlyingModel.isPending,
            hasPendingData: underlyingModel.hasPendingData,
            state: underlyingModel.state
          }
        };
        console.log('Model state:', modelState);
        
        // Wait for model to be ready if it's pending
        // Check both proxy and underlying model
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const checkModel = (currentModel.model || currentModel) as any;
        if (checkModel.isPending) {
          console.log('Model is pending, waiting for it to be ready...');
          let attempts = 0;
          const maxAttempts = 100; // 5 seconds
          while (checkModel.isPending && attempts < maxAttempts && isMounted) {
            await new Promise(resolve => setTimeout(resolve, 50));
            attempts++;
          }
          console.log('Model ready check complete, isPending:', checkModel.isPending, 'after', attempts, 'attempts');
        }
        
        // Wait for model to have data loaded
        if (checkModel.rowCount === 0 && checkModel.columnCount === 0) {
          console.log('Model has no data yet, waiting for data to load...');
          let attempts = 0;
          const maxAttempts = 100; // 5 seconds
          while (checkModel.rowCount === 0 && checkModel.columnCount === 0 && attempts < maxAttempts && isMounted) {
            await new Promise(resolve => setTimeout(resolve, 50));
            attempts++;
          }
          console.log('Model data check complete, rowCount:', checkModel.rowCount, 'columnCount:', checkModel.columnCount, 'after', attempts, 'attempts');
        }
        
        // Log final model state
        console.log('Final model state:', {
          isReady: currentModel.isReady,
          isPending: currentModel.isPending,
          rowCount: currentModel.rowCount,
          columnCount: currentModel.columnCount
        });
        
        // Check if model needs to be subscribed or initialized
        if (typeof currentModel.subscribe === 'function') {
          console.log('Model has subscribe method');
        }
        
        // Check if model needs to be started or activated
        if (typeof currentModel.start === 'function') {
          console.log('Model has start method, calling it...');
          currentModel.start();
        }
        if (typeof currentModel.activate === 'function') {
          console.log('Model has activate method, calling it...');
          currentModel.activate();
        }
        
        // Note: Don't call setViewport manually - IrisGrid handles this internally

        // Small delay to ensure model is fully initialized
        await new Promise(resolve => setTimeout(resolve, 200));

        if (!isMounted) {
          currentModel?.close();
          return;
        }

        // Set model and wait for React to render
        setModel(currentModel);
        setLoading(false);
        
        // Give React time to fully mount and render the IrisGrid component
        // The grid needs time to initialize its canvas and renderer
        await new Promise(resolve => setTimeout(resolve, 300));
        
        if (!isMounted) return;
        
        // Log final state after React has rendered
        console.log('After React render - Model state:', {
          isReady: currentModel.isReady,
          isPending: currentModel.isPending,
          rowCount: currentModel.rowCount,
          columnCount: currentModel.columnCount
        });
      } catch (err) {
        if (!isMounted) return;
        setError(err instanceof Error ? err.message : 'Failed to connect to DeepHaven');
        setLoading(false);
      }
    };

    connectAndFetchTable();

    // Cleanup
    return () => {
      isMounted = false;
      if (currentModel) {
        currentModel.close();
      }
      if (ide) {
        ide.close();
      }
      if (connection) {
        connection.close();
      }
      if (client) {
        client.close();
      }
    };
  }, [serverUrl, tableName, authToken]);

  if (loading) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        <p>Connecting to DeepHaven server and loading table...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        <h3>Error</h3>
        <p>{error}</p>
        <p>Make sure DeepHaven server is running at {serverUrl}</p>
      </div>
    );
  }

  if (!model) {
    return (
      <div style={{ padding: '20px' }}>
        <p>No table loaded</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="iris-grid-container"
      style={{ 
        height: '600px', 
        width: '100%', 
        position: 'relative',
        backgroundColor: 'var(--dh-color-grid-bg, #1a1a1a)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}
    >
      {model ? (
        <Suspense fallback={<div style={{ padding: '20px', color: 'white' }}>Loading grid...</div>}>
          <IrisGrid 
            key={tableName} 
            model={model}
            name={tableName}
            onError={(error) => {
              console.error('IrisGrid error:', error);
              setError(error instanceof Error ? error.message : 'Grid error occurred');
            }}
            onStateChange={(irisGridState, gridState) => {
              console.log('IrisGrid state changed:', { irisGridState, gridState });
            }}
          />
        </Suspense>
      ) : (
        <div style={{ padding: '20px', color: 'white' }}>
          {!dh && <div>Loading DeepHaven API...</div>}
          {!model && dh && <div>Loading model...</div>}
        </div>
      )}
        

    </div>
  );
};

export default DeephavenTable;
