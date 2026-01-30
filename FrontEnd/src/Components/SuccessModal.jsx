import React from "react";
import * as ReactDOM from "react-dom";
const Backdrop = (props) => {
  return (
    <div
      className="fixed inset-0 bg-black opacity-25"
      onClick={() => props.close()}
    ></div>
  );
};

const ModalOverlay = (props) => {
  return (
    <>
    
    {props.children}
    </>
  );
};

const SuccessModal = (props) => {
  return (
    <>
      {ReactDOM.createPortal(
        <Backdrop close={() => console.log("Backdrop clicked")} />,
        document.getElementById("backdrop-root")
      )}
      {ReactDOM.createPortal(
        <ModalOverlay>{props.children}</ModalOverlay>,
        document.getElementById("overlay-root")
      )}
    </>
  );
};

export default SuccessModal;
